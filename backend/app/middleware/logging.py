from functools import wraps
from flask import request
from app.models.report import AuditLog

def audit_log(action_type, entity_type=None):
    """Decorator to automatically log actions to audit trail"""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            # Execute the function
            result = f(*args, **kwargs)
            
            # Log the action
            try:
                if hasattr(request, 'current_user'):
                    user_id = request.current_user.get('_id')
                    
                    log_data = {
                        'user_id': user_id,
                        'action_type': action_type,
                        'entity_type': entity_type,
                        'ip_address': request.remote_addr,
                        'details': {
                            'method': request.method,
                            'path': request.path,
                            'query_params': dict(request.args)
                        }
                    }
                    
                    # Try to extract entity_id from kwargs or response
                    if 'id' in kwargs:
                        log_data['entity_id'] = kwargs['id']
                    
                    AuditLog.create(log_data)
            except Exception as e:
                # Don't fail the request if logging fails
                print(f"Audit logging failed: {str(e)}")
            
            return result
        
        return decorated
    return decorator
