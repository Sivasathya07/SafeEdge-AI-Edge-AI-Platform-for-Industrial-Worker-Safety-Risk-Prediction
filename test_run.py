import os
import sys

# Ensure project root is in system path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.video_analysis import analyze_video

video_path = os.path.join("test_videos", "site.mp4.mp4")
print(f"Running video analysis on: {video_path}")

try:
    results = analyze_video(video_path)
    print("\n--- Analysis Finished Successfully ---")
    print(f"Persons: {results['persons']}")
    print(f"Helmets: {results['helmets']}")
    print(f"Vests: {results['vests']}")
    print(f"Fall Count: {results['fallCount']}")
    print(f"Zone Violations: {results['zoneViolations']}")
    print(f"Risk Score: {results['risk_score']}")
    print(f"Risk Level: {results['risk_level']}")
    print(f"Frames Analyzed: {results['framesAnalyzed']}")
    print(f"Timeline entries: {len(results['timeline'])}")
    print("---------------------------------------")
except Exception as e:
    import traceback
    print("Error during video analysis:")
    traceback.print_exc()
