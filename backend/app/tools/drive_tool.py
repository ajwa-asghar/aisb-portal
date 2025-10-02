"""
AI Skill Bridge - Drive Tool (Mock)
"""
import uuid

def create_upload_link(student_id: str, filename: str = "video.mp4"):
    """Create secure upload link (mock implementation)"""
    # Generate mock upload URL
    upload_url = f"https://mock-drive.example.com/upload/{student_id}/{filename}"
    token = str(uuid.uuid4())
    
    return {
        "status": "success",
        "upload_url": upload_url,
        "token": token,
        "expires_at": "2024-12-31T23:59:59Z",
        "message": "Upload link generated"
    }

def download_file(file_id: str):
    """Download file from drive (mock implementation)"""
    return {
        "status": "mock",
        "file_path": f"/tmp/mock_download_{file_id}",
        "message": "Mock file download completed"
    }

def list_files(folder_id: str = None):
    """List files in drive folder (mock implementation)"""
    return {
        "status": "mock",
        "files": [
            {"id": "file1", "name": "video1.mp4", "size": 1024000},
            {"id": "file2", "name": "video2.mp4", "size": 2048000}
        ],
        "message": "Mock file list returned"
    }
