import logging
import threading
from flask import Flask, render_template, request, jsonify
import os
from models.config import get_config, save_config

logger = logging.getLogger(__name__)

# Create Flask app
app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "gesture_keyboard_secret")

@app.route('/')
def index():
    """Render the configuration UI."""
    config = get_config()
    return render_template('index.html', config=config)

@app.route('/save_config', methods=['POST'])
def save_config_route():
    """Save updated configuration."""
    try:
        new_config = request.json
        
        # Validate and convert types
        if 'pinch_threshold' in new_config:
            new_config['pinch_threshold'] = int(new_config['pinch_threshold'])
        
        if 'click_cooldown' in new_config:
            new_config['click_cooldown'] = float(new_config['click_cooldown'])
        
        if 'keyboard_opacity' in new_config:
            new_config['keyboard_opacity'] = float(new_config['keyboard_opacity'])
        
        if 'show_debug_window' in new_config:
            new_config['show_debug_window'] = bool(new_config['show_debug_window'])
        
        # Update config
        current_config = get_config()
        for key, value in new_config.items():
            current_config[key] = value
        
        # Save updated config
        if save_config(current_config):
            return jsonify({"status": "success", "message": "Configuration saved successfully"})
        else:
            return jsonify({"status": "error", "message": "Failed to save configuration"}), 500
    
    except Exception as e:
        logger.error(f"Error saving configuration: {str(e)}")
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/get_config')
def get_config_route():
    """Get current configuration."""
    return jsonify(get_config())

def start_config_server():
    """Start the Flask server for configuration UI."""
    logger.info("Starting configuration server on port 5000")
    
    # Run the Flask app
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
