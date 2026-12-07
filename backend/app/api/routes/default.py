from flask import Blueprint, jsonify

default_bp = Blueprint('default', __name__)

@default_bp.route('/', methods=['GET'])
def index():
    return jsonify(
        {
            "message": "Welcome to the API", 
            "version": "1.0.0",
            "status": "running"
        }
    )