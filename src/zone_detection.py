import cv2
import os
import math

def get_restricted_zone_bounds(width, height):
    """Default danger zone: right 40% of image, vertical middle band."""
    zone_x1 = int(width * 0.55)
    zone_y1 = int(height * 0.20)
    zone_x2 = int(width * 0.95)
    zone_y2 = int(height * 0.85)
    return zone_x1, zone_y1, zone_x2, zone_y2


def draw_restricted_zone(img, zone_bounds=None):
    """
    Draw a professional, modern semi-transparent danger zone overlay.
    Includes thin modern border lines, highlighted corner brackets, and a safe HUD pill label.
    """
    height, width = img.shape[:2]
    if zone_bounds is None:
        zone_bounds = get_restricted_zone_bounds(width, height)

    zone_x1, zone_y1, zone_x2, zone_y2 = zone_bounds

    # Create semi-transparent overlay (ambient warning red glow)
    overlay = img.copy()
    cv2.rectangle(overlay, (zone_x1, zone_y1), (zone_x2, zone_y2), (0, 0, 220), -1)
    cv2.addWeighted(overlay, 0.15, img, 0.85, 0, img)

    # Helper for dashed line
    def draw_dashed_line(image, pt_a, pt_b, line_color, line_thickness=1, gap_len=10):
        dx = pt_b[0] - pt_a[0]
        dy = pt_b[1] - pt_a[1]
        line_len = math.sqrt(dx*dx + dy*dy)
        if line_len == 0:
            return
        ux = dx / line_len
        uy = dy / line_len
        
        current_len = 0
        draw = True
        while current_len < line_len:
            next_len = min(current_len + gap_len, line_len)
            p1 = (int(pt_a[0] + ux * current_len), int(pt_a[1] + uy * current_len))
            p2 = (int(pt_a[0] + ux * next_len), int(pt_a[1] + next_len * uy))
            if draw:
                cv2.line(image, p1, p2, line_color, line_thickness, cv2.LINE_AA)
            draw = not draw
            current_len = next_len

    # Draw neon-dashed border
    orange_glow = (0, 100, 255)
    red_bright = (0, 0, 255)
    
    # Outer orange glow rectangle
    cv2.rectangle(img, (zone_x1, zone_y1), (zone_x2, zone_y2), orange_glow, 3, cv2.LINE_AA)
    
    # Inner red dashed line along borders
    draw_dashed_line(img, (zone_x1, zone_y1), (zone_x2, zone_y1), red_bright, 2)
    draw_dashed_line(img, (zone_x2, zone_y1), (zone_x2, zone_y2), red_bright, 2)
    draw_dashed_line(img, (zone_x2, zone_y2), (zone_x1, zone_y2), red_bright, 2)
    draw_dashed_line(img, (zone_x1, zone_y2), (zone_x1, zone_y1), red_bright, 2)

    # Draw corner brackets for tech-HUD appearance
    bracket_len = min(25, int((zone_x2 - zone_x1) * 0.1), int((zone_y2 - zone_y1) * 0.1))
    bracket_thick = 3
    color = red_bright

    # Top-Left Bracket
    cv2.line(img, (zone_x1, zone_y1), (zone_x1 + bracket_len, zone_y1), color, bracket_thick)
    cv2.line(img, (zone_x1, zone_y1), (zone_x1, zone_y1 + bracket_len), color, bracket_thick)

    # Top-Right Bracket
    cv2.line(img, (zone_x2, zone_y1), (zone_x2 - bracket_len, zone_y1), color, bracket_thick)
    cv2.line(img, (zone_x2, zone_y1), (zone_x2, zone_y1 + bracket_len), color, bracket_thick)

    # Bottom-Left Bracket
    cv2.line(img, (zone_x1, zone_y2), (zone_x1 + bracket_len, zone_y2), color, bracket_thick)
    cv2.line(img, (zone_x1, zone_y2), (zone_x1, zone_y2 - bracket_len), color, bracket_thick)

    # Bottom-Right Bracket
    cv2.line(img, (zone_x2, zone_y2), (zone_x2 - bracket_len, zone_y2), color, bracket_thick)
    cv2.line(img, (zone_x2, zone_y2), (zone_x2, zone_y2 - bracket_len), color, bracket_thick)

    # Draw Pill Tag for the Restricted Zone Header
    tag_text = " WARNING: RESTRICTED DANGER ZONE "
    font = cv2.FONT_HERSHEY_DUPLEX
    font_scale = 0.45
    text_thickness = 1
    (tw, th), baseline = cv2.getTextSize(tag_text, font, font_scale, text_thickness)

    # Pill Background
    pill_y1 = max(0, zone_y1 - th - 12)
    pill_y2 = zone_y1
    cv2.rectangle(img, (zone_x1, pill_y1), (zone_x1 + tw + 14, pill_y2), (0, 0, 255), -1, cv2.LINE_AA)
    
    # Draw hazard stripes at the end of the pill
    for offset in range(0, 10, 3):
        cv2.line(img, (zone_x1 + tw + 14 + offset, pill_y1), (zone_x1 + tw + 10 + offset, pill_y2), (0, 255, 255), 2, cv2.LINE_AA)
         
    cv2.putText(
        img,
        tag_text,
        (zone_x1 + 7, zone_y1 - 6),
        font,
        font_scale,
        (255, 255, 255),
        text_thickness,
        cv2.LINE_AA,
    )

    return img, zone_bounds


def check_restricted_zone(image_path, person_results, save_path=None, conf_thresh=0.55):
    """
    Check if detected workers intrude into the restricted zone on a static image.
    Returns (violations_count, annotated_image).
    """
    img = cv2.imread(image_path)
    if img is None:
        return 0, None

    img, zone_bounds = draw_restricted_zone(img)
    zone_x1, zone_y1, zone_x2, zone_y2 = zone_bounds
    violations = 0

    if person_results and person_results[0].boxes:
        for box in person_results[0].boxes:
            conf = float(box.conf[0].item()) if box.conf is not None else 1.0
            if conf < conf_thresh:
                continue

            x1, y1, x2, y2 = map(int, box.xyxy[0])
            center_x = (x1 + x2) // 2
            center_y = (y1 + y2) // 2

            if zone_x1 <= center_x <= zone_x2 and zone_y1 <= center_y <= zone_y2:
                violations += 1
                cv2.rectangle(img, (x1, y1), (x2, y2), (0, 0, 255), 2, cv2.LINE_AA)

                lbl = "RESTRICTED AREA INTRUSION"
                font = cv2.FONT_HERSHEY_DUPLEX
                (lw, lh), _ = cv2.getTextSize(lbl, font, 0.45, 1)

                cv2.rectangle(img, (x1, max(0, y1 - lh - 10)), (x1 + lw + 10, y1), (0, 0, 255), -1)
                cv2.putText(
                    img,
                    lbl,
                    (x1 + 5, y1 - 5),
                    font,
                    0.45,
                    (255, 255, 255),
                    1,
                    cv2.LINE_AA,
                )

    if save_path:
        cv2.imwrite(save_path, img)

    return violations, img


def check_restricted_zone_frame(frame, person_results, conf_thresh=0.55):
    """
    Zone intrusion check for video frames (standalone context).
    Returns (violations, annotated_frame).
    """
    img = frame.copy()
    img, zone_bounds = draw_restricted_zone(img)
    zone_x1, zone_y1, zone_x2, zone_y2 = zone_bounds
    violations = 0

    if person_results and person_results[0].boxes:
        for box in person_results[0].boxes:
            conf = float(box.conf[0].item()) if box.conf is not None else 1.0
            if conf < conf_thresh:
                continue

            x1, y1, x2, y2 = map(int, box.xyxy[0])
            center_x = (x1 + x2) // 2
            center_y = (y1 + y2) // 2

            if zone_x1 <= center_x <= zone_x2 and zone_y1 <= center_y <= zone_y2:
                violations += 1
                cv2.rectangle(img, (x1, y1), (x2, y2), (0, 0, 255), 2, cv2.LINE_AA)

                lbl = "RESTRICTED!"
                font = cv2.FONT_HERSHEY_DUPLEX
                (lw, lh), _ = cv2.getTextSize(lbl, font, 0.45, 1)

                cv2.rectangle(img, (x1, max(0, y1 - lh - 10)), (x1 + lw + 10, y1), (0, 0, 255), -1, cv2.LINE_AA)
                cv2.putText(
                    img,
                    lbl,
                    (x1 + 5, y1 - 5),
                    font,
                    0.45,
                    (255, 255, 255),
                    1,
                    cv2.LINE_AA,
                )

    return violations, img
