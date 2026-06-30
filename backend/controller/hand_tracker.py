import cv2
import mediapipe as mp
import numpy as np
import logging
from models.config import get_config

logger = logging.getLogger(__name__)

class HandTracker:
    """Class to handle hand tracking using MediaPipe."""
    
    def __init__(self):
        """Initialize the hand tracker with MediaPipe Hands."""
        self.mp_hands = mp.solutions.hands
        self.mp_drawing = mp.solutions.drawing_utils
        self.mp_drawing_styles = mp.solutions.drawing_styles
        
        # Initialize MediaPipe Hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Initialize variables to store hand landmark positions
        self.hand_landmarks = None
        self.pinch_detected = False
        self.fist_detected = False
        self.right_click_detected = False
        self.index_finger_pos = (0, 0)
        self.thumb_pos = (0, 0)
        self.middle_finger_pos = (0, 0)
        
        logger.info("HandTracker initialized")
    
    def process_frame(self, frame):
        """Process a video frame to detect hands and landmarks."""
        if frame is None:
            logger.warning("Received empty frame for processing")
            return
        
        # Convert the BGR image to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Process the frame with MediaPipe Hands
        results = self.hands.process(rgb_frame)
        
        # Reset detection flags
        self.hand_landmarks = None
        self.pinch_detected = False
        self.fist_detected = False
        self.right_click_detected = False
        
        # If hands are detected, extract landmark positions
        if results.multi_hand_landmarks:
            # Use the first detected hand
            self.hand_landmarks = results.multi_hand_landmarks[0]
            
            # Get the positions of the index finger tip, middle finger tip, and thumb tip
            h, w, _ = frame.shape
            index_finger_tip = self.hand_landmarks.landmark[self.mp_hands.HandLandmark.INDEX_FINGER_TIP]
            middle_finger_tip = self.hand_landmarks.landmark[self.mp_hands.HandLandmark.MIDDLE_FINGER_TIP]
            thumb_tip = self.hand_landmarks.landmark[self.mp_hands.HandLandmark.THUMB_TIP]
            
            # Convert normalized coordinates to pixel coordinates
            self.index_finger_pos = (int(index_finger_tip.x * w), int(index_finger_tip.y * h))
            self.middle_finger_pos = (int(middle_finger_tip.x * w), int(middle_finger_tip.y * h))
            self.thumb_pos = (int(thumb_tip.x * w), int(thumb_tip.y * h))
            
            # Check if pinch gesture is detected (index finger and thumb are close)
            pinch_distance = self._calculate_distance(self.index_finger_pos, self.thumb_pos)
            
            # Check if right-click gesture is detected (index and middle finger are close)
            right_click_distance = self._calculate_distance(self.index_finger_pos, self.middle_finger_pos)
            
            # Get the pinch threshold from config
            config = get_config()
            pinch_threshold = config.get('pinch_threshold', 40)
            right_click_threshold = config.get('right_click_threshold', 35)  # Slightly tighter for precision
            
            if pinch_distance < pinch_threshold:
                self.pinch_detected = True
                logger.debug(f"Pinch gesture detected. Distance: {pinch_distance}")
            
            if right_click_distance < right_click_threshold:
                self.right_click_detected = True
                logger.debug(f"Right-click gesture detected. Distance: {right_click_distance}")
            
            # Check for fist gesture
            self.fist_detected = self._detect_fist_gesture()
            if self.fist_detected:
                logger.debug("Fist gesture detected")
    
    def _calculate_distance(self, point1, point2):
        """Calculate Euclidean distance between two points."""
        return np.sqrt((point1[0] - point2[0])**2 + (point1[1] - point2[1])**2)
    
    def _detect_fist_gesture(self):
        """Detect if hand is making a fist gesture (all fingers curled)."""
        if not self.hand_landmarks:
            return False
        
        # Get landmark positions for all fingertips and their corresponding joints
        landmarks = self.hand_landmarks.landmark
        
        # Finger tip and pip (proximal interphalangeal) landmarks
        finger_tips = [
            self.mp_hands.HandLandmark.THUMB_TIP,
            self.mp_hands.HandLandmark.INDEX_FINGER_TIP,
            self.mp_hands.HandLandmark.MIDDLE_FINGER_TIP,
            self.mp_hands.HandLandmark.RING_FINGER_TIP,
            self.mp_hands.HandLandmark.PINKY_TIP
        ]
        
        finger_pips = [
            self.mp_hands.HandLandmark.THUMB_IP,  # Thumb has IP instead of PIP
            self.mp_hands.HandLandmark.INDEX_FINGER_PIP,
            self.mp_hands.HandLandmark.MIDDLE_FINGER_PIP,
            self.mp_hands.HandLandmark.RING_FINGER_PIP,
            self.mp_hands.HandLandmark.PINKY_PIP
        ]
        
        # Check if all fingers are curled (tip is below/behind the PIP joint)
        curled_fingers = 0
        
        for i, (tip, pip) in enumerate(zip(finger_tips, finger_pips)):
            tip_landmark = landmarks[tip]
            pip_landmark = landmarks[pip]
            
            # For thumb, check if tip is to the left/right of IP joint (depending on hand orientation)
            if i == 0:  # Thumb
                if abs(tip_landmark.x - pip_landmark.x) < 0.05:  # Thumb curled inward
                    curled_fingers += 1
            else:  # Other fingers
                # Check if fingertip is below the PIP joint (curled)
                if tip_landmark.y > pip_landmark.y:
                    curled_fingers += 1
        
        # Consider it a fist if at least 4 out of 5 fingers are curled
        return curled_fingers >= 4
    
    def is_hand_detected(self):
        """Check if a hand is currently detected."""
        return self.hand_landmarks is not None
    
    def is_pinch_gesture(self):
        """Check if a pinch gesture is detected."""
        return self.pinch_detected
    
    def is_fist_gesture(self):
        """Check if a fist gesture is detected."""
        return self.fist_detected
    
    def is_right_click_gesture(self):
        """Check if a right-click gesture (index + middle finger touch) is detected."""
        return self.right_click_detected
    
    def get_middle_finger_position(self):
        """Get the position of the middle finger tip."""
        return self.middle_finger_pos
    
    def get_index_finger_position(self):
        """Get the position of the index finger tip."""
        return self.index_finger_pos
    
    def get_thumb_position(self):
        """Get the position of the thumb tip."""
        return self.thumb_pos
    
    def draw_landmarks(self, frame):
        """Draw hand landmarks on the frame for debugging."""
        if self.hand_landmarks:
            self.mp_drawing.draw_landmarks(
                frame,
                self.hand_landmarks,
                self.mp_hands.HAND_CONNECTIONS,
                self.mp_drawing_styles.get_default_hand_landmarks_style(),
                self.mp_drawing_styles.get_default_hand_connections_style()
            )
            
            # Draw circles at finger positions
            cv2.circle(frame, self.index_finger_pos, 10, (0, 255, 0), -1)  # Green for index
            cv2.circle(frame, self.middle_finger_pos, 10, (0, 0, 255), -1)  # Red for middle
            cv2.circle(frame, self.thumb_pos, 10, (255, 0, 0), -1)  # Blue for thumb
            
            # Draw lines between fingers for gesture visualization
            cv2.line(frame, self.index_finger_pos, self.thumb_pos, (255, 255, 0), 2)  # Pinch line
            cv2.line(frame, self.index_finger_pos, self.middle_finger_pos, (255, 0, 255), 2)  # Right-click line
            
            # Visualize gesture status
            y_offset = 50
            if self.pinch_detected:
                cv2.putText(frame, "LEFT CLICK", (50, y_offset), 
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                y_offset += 40
            
            if self.right_click_detected:
                cv2.putText(frame, "RIGHT CLICK", (50, y_offset), 
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
                y_offset += 40
            
            if self.fist_detected:
                cv2.putText(frame, "FIST - MODE SWITCH", (50, y_offset), 
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 0), 2)
