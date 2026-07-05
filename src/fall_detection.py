import cv2
import math

def check_fall_box(box, conf_thresh=0.65, aspect_ratio_thresh=1.35, angle_thresh=38.0):
    """
    Checks if a single bounding box represents a horizontal/fallen posture.
    Returns (is_fall, aspect_ratio, angle).
    
    Robustness metrics:
    - High confidence threshold to filter noisy or incomplete detections.
    - Aspect ratio (width / height) must be significantly horizontal (>= aspect_ratio_thresh).
    - Body diagonal angle to horizontal plane must be low (<= angle_thresh).
    """
    conf = float(box.conf[0].item()) if box.conf is not None else 1.0
    if conf < conf_thresh:
        return False, 0.0, 0.0

    x1, y1, x2, y2 = map(int, box.xyxy[0])
    width = x2 - x1
    height = y2 - y1

    if height <= 0 or width <= 0:
        return False, 0.0, 0.0

    # Aspect ratio: wide bounding box indicates lying/horizontal posture
    aspect_ratio = width / height

    # Body angle estimation: angle of the diagonal matching horizontal plane (0-90 degrees)
    angle = math.degrees(math.atan2(height, width))

    # A fall has a high aspect ratio (wide) and low angle of diagonal to the horizontal plane
    is_fall = aspect_ratio >= aspect_ratio_thresh and angle <= angle_thresh
    return is_fall, aspect_ratio, angle


def detect_fall(person_results, image=None, conf_thresh=0.65, aspect_ratio_thresh=1.35, angle_thresh=38.0):
    """
    Detect falls using aspect ratio, body angle, and confidence threshold.
    Returns (fall_count, annotated_image).
    Clamped to report at most one fall event per frame.
    """
    fall_count = 0
    annotated = image.copy() if image is not None else None

    if not person_results or not person_results[0].boxes:
        return fall_count, annotated

    for box in person_results[0].boxes:
        is_fall, aspect_ratio, angle = check_fall_box(
            box,
            conf_thresh=conf_thresh,
            aspect_ratio_thresh=aspect_ratio_thresh,
            angle_thresh=angle_thresh
        )

        if is_fall:
            fall_count += 1
            if annotated is not None:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                
                # Draw high-visibility red box with semi-transparent warning overlay
                overlay = annotated.copy()
                cv2.rectangle(overlay, (x1, y1), (x2, y2), (0, 0, 255), -1)
                cv2.addWeighted(overlay, 0.25, annotated, 0.75, 0, annotated)
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 0, 255), 2, cv2.LINE_AA)
                
                # Tech-HUD bracket label
                lbl_text = f"FALL DETECTED (AR:{aspect_ratio:.2f}, Angle:{angle:.1f}deg)"
                font = cv2.FONT_HERSHEY_DUPLEX
                font_scale = 0.45
                thickness = 1
                (tw, th), baseline = cv2.getTextSize(lbl_text, font, font_scale, thickness)
                
                # Draw pill header above the box
                pill_y1 = max(0, y1 - th - 12)
                cv2.rectangle(annotated, (x1, pill_y1), (min(annotated.shape[1], x1 + tw + 10), y1), (0, 0, 255), -1, cv2.LINE_AA)
                cv2.putText(
                    annotated,
                    lbl_text,
                    (x1 + 5, y1 - 6),
                    font,
                    font_scale,
                    (255, 255, 255),
                    thickness,
                    cv2.LINE_AA,
                )

    # Hard-clamp to report at most one fall event per frame to prevent duplicate/runaway count reports
    return min(fall_count, 1), annotated


def detect_fall_on_frame(person_results, frame):
    """Fall detection for video frames (numpy array)."""
    return detect_fall(person_results, frame)
