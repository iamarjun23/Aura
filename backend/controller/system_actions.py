import webbrowser
import logging
import os
import threading
import time

# Import pyautogui with failsafe handling for X11 environments
try:
    import pyautogui
    # Disable failsafe to prevent issues in VNC environments
    pyautogui.FAILSAFE = False
except Exception as e:
    logging.warning(f"PyAutoGUI import failed: {e}. Some keyboard/mouse actions may not work.")
    pyautogui = None

logger = logging.getLogger(__name__)

# Dictionary of available actions
ACTIONS = {
    # Web shortcuts
    "open_google": {"name": "Open Google", "url": "https://www.google.com"},
    "open_youtube": {"name": "Open YouTube", "url": "https://www.youtube.com"},
    "open_gmail": {"name": "Open Gmail", "url": "https://mail.google.com"},
    "open_wordpad": {"name": "Open WordPad", "custom_function": lambda: os.system('wordpad')},
    "open_maps": {"name": "Open Maps", "url": "https://maps.google.com"},
    "open_music": {"name": "Open Music", "url": "https://music.youtube.com"},
    "open_news": {"name": "Open News", "url": "https://news.google.com"},
    
    # System actions
    "copy": {"name": "Copy", "hotkey": ["ctrl", "c"]},
    "paste": {"name": "Paste", "hotkey": ["ctrl", "v"]},
    "cut": {"name": "Cut", "hotkey": ["ctrl", "x"]},
    "undo": {"name": "Undo", "hotkey": ["ctrl", "z"]},
    "select_all": {"name": "Select All", "hotkey": ["ctrl", "a"]},
    
    # Media controls
    "volume_up": {"name": "Volume Up", "hotkey": ["volumeup"]},
    "volume_down": {"name": "Volume Down", "hotkey": ["volumedown"]},
    "mute": {"name": "Mute", "hotkey": ["volumemute"]},
    
    # Other system functions
    "screenshot": {"name": "Screenshot", "hotkey": ["win", "shift", "s"]},
    "open_settings": {"name": "Open Settings", "custom_function": "open_settings_ui"},
    
    # QWERTY keyboard keys
    "key_q": {"name": "Key Q", "key": "q"},
    "key_w": {"name": "Key W", "key": "w"},
    "key_e": {"name": "Key E", "key": "e"},
    "key_r": {"name": "Key R", "key": "r"},
    "key_t": {"name": "Key T", "key": "t"},
    "key_y": {"name": "Key Y", "key": "y"},
    "key_u": {"name": "Key U", "key": "u"},
    "key_i": {"name": "Key I", "key": "i"},
    "key_o": {"name": "Key O", "key": "o"},
    "key_p": {"name": "Key P", "key": "p"},
    "key_a": {"name": "Key A", "key": "a"},
    "key_s": {"name": "Key S", "key": "s"},
    "key_d": {"name": "Key D", "key": "d"},
    "key_f": {"name": "Key F", "key": "f"},
    "key_g": {"name": "Key G", "key": "g"},
    "key_h": {"name": "Key H", "key": "h"},
    "key_j": {"name": "Key J", "key": "j"},
    "key_k": {"name": "Key K", "key": "k"},
    "key_l": {"name": "Key L", "key": "l"},
    "key_z": {"name": "Key Z", "key": "z"},
    "key_x": {"name": "Key X", "key": "x"},
    "key_c": {"name": "Key C", "key": "c"},
    "key_v": {"name": "Key V", "key": "v"},
    "key_b": {"name": "Key B", "key": "b"},
    "key_n": {"name": "Key N", "key": "n"},
    "key_m": {"name": "Key M", "key": "m"},
    
    # Special keys
    "backspace": {"name": "Backspace", "key": "backspace"},
    "enter": {"name": "Enter", "key": "enter"},
    "shift": {"name": "Shift", "key": "shift"},
    "ctrl": {"name": "Ctrl", "key": "ctrl"},
    "alt": {"name": "Alt", "key": "alt"},
    "win": {"name": "Windows", "key": "win"},
    "space": {"name": "Space", "key": "space"},
    "up": {"name": "Up", "key": "up"},
    "down": {"name": "Down", "key": "down"},
    "left": {"name": "Left", "key": "left"},
    "right": {"name": "Right", "key": "right"}
}

def perform_action(action_id):
    """
    Perform the specified action.
    
    Args:
        action_id: String identifier for the action to perform
    """
    if action_id not in ACTIONS:
        logger.error(f"Unknown action: {action_id}")
        return False
    
    action = ACTIONS[action_id]
    logger.info(f"Performing action: {action['name']}")
    
    try:
        # Run the action in a separate thread to avoid blocking the UI
        threading.Thread(target=_execute_action, args=(action,)).start()
        return True
    except Exception as e:
        logger.error(f"Error performing action {action_id}: {str(e)}")
        return False

def _execute_action(action):
    """Execute the specified action."""
    try:
        # Check if it's a URL action
        if "url" in action:
            webbrowser.open(action["url"])
        
        # Check if it's a hotkey action
        elif "hotkey" in action:
            if pyautogui:
                pyautogui.hotkey(*action["hotkey"])
            else:
                logger.warning("PyAutoGUI not available, cannot perform hotkey action")
        
        # Check if it's a single key press
        elif "key" in action:
            if pyautogui:
                pyautogui.press(action["key"])
                logger.info(f"Pressed key: {action['key']}")
            else:
                logger.warning("PyAutoGUI not available, cannot perform key press")
        
        # Check if it's a custom function
        elif "custom_function" in action:
            if action["custom_function"] == "open_settings_ui":
                # Open the settings in the browser
                webbrowser.open(f"http://localhost:5000")
            else:
                logger.warning(f"Unknown custom function: {action['custom_function']}")
        
        else:
            logger.warning(f"Action {action['name']} doesn't have a defined behavior")
    
    except Exception as e:
        logger.error(f"Error executing action {action['name']}: {str(e)}")
