import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

def create_app():
    # Automatically locate the React production build folder (Local or Cloud)
    build_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend-build"))
    if not os.path.exists(build_folder):
        build_folder = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "build"))

    app = Flask(__name__, static_folder=build_folder, static_url_path="")
    CORS(app)
    
    app.config['SECRET_KEY'] = 'super-secret-final-year-project-key'
    app.config['UPLOAD_FOLDER'] = os.path.join(app.root_path, 'instance', 'uploads')
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    
    # Register the Machine Learning API Blueprint
    from routes.api import api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # Catch-all route to serve the React interface and support page refreshes
    @app.route('/', defaults={'path': ''})
    @app.route('/<path:path>')
    def serve_react(path):
        if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
            return send_from_directory(app.static_folder, path)
        return send_from_directory(app.static_folder, 'index.html')
        
    return app

if __name__ == '__main__':
    app = create_app()
    # Dynamically select port 7860 for Hugging Face Cloud or port 5000 for local testing
    port = int(os.environ.get('PORT', 7860))
    app.run(debug=True, host='0.0.0.0', port=port)