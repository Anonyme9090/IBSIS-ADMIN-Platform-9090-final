import { useState } from 'react';
import { UserRole } from '../App';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { CheckCircle2, Send } from 'lucide-react';
import { alertService } from '../lib/services';

interface AlertModalProps {
  alert: {
    _id: string;
    alert_type: string;
    severity: string;
    location?: string;
    worker_id?: string;
    worker_name?: string;
    description: string;
    status: string;
    created_at: string;
    acknowledged_by?: string;
    acknowledged_at?: string;
  };
  userRole: UserRole;
  onClose: () => void;
  onAcknowledge?: () => void;
  onCommandSent?: () => void;
}

export default function AlertModal({ alert, userRole, onClose, onAcknowledge, onCommandSent }: AlertModalProps) {
  const [notes, setNotes] = useState('');
  const [command, setCommand] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAcknowledge = async () => {
    try {
      setLoading(true);
      await alertService.acknowledgeAlert(alert._id);
      toast.success('Alert Acknowledged', {
        description: `Alert has been acknowledged successfully.`
      });
      if (onAcknowledge) onAcknowledge();
      onClose();
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
      toast.error('Failed to acknowledge alert', {
        description: 'Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendCommand = async () => {
    if (!command.trim()) {
      toast.error('Command Required', {
        description: 'Please enter a command before sending.'
      });
      return;
    }
    
    try {
      setLoading(true);
      await alertService.sendCommand(alert._id, command);
      toast.success('Command Sent', {
        description: `Command sent successfully.`
      });
      if (onCommandSent) onCommandSent();
      onClose();
    } catch (error) {
      console.error('Failed to send command:', error);
      toast.error('Failed to send command', {
        description: 'Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-700 text-slate-100 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-slate-100">Alert Details</DialogTitle>
          <DialogDescription className="text-slate-400">
            {alert.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            {alert.worker_name && (
              <div>
                <p className="text-slate-500 mb-1">Worker</p>
                <p className="text-slate-100">{alert.worker_name}</p>
              </div>
            )}
            {alert.location && (
              <div>
                <p className="text-slate-500 mb-1">Location</p>
                <p className="text-slate-100">{alert.location}</p>
              </div>
            )}
            <div>
              <p className="text-slate-500 mb-1">Type</p>
              <p className="text-slate-100">{alert.alert_type}</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Severity</p>
              <p className="text-slate-100 capitalize">{alert.severity}</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Status</p>
              <p className="text-slate-100">{alert.status}</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Time</p>
              <p className="text-slate-100">{new Date(alert.created_at).toLocaleString()}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-slate-300">
              Notes (Optional)
            </Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this alert..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
              rows={3}
            />
          </div>

          {userRole === 'admin' && (
            <div className="space-y-2">
              <Label htmlFor="command" className="text-slate-300">
                Command (Admin Only)
              </Label>
              <Textarea
                id="command"
                placeholder="Enter corrective action or command..."
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
          >
            Cancel
          </Button>
          
          {(userRole === 'admin' || userRole === 'supervisor') && alert.status === 'Active' && (
            <Button
              onClick={handleAcknowledge}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              {loading ? 'Acknowledging...' : 'Acknowledge'}
            </Button>
          )}
          
          {userRole === 'admin' && (
            <Button
              onClick={handleSendCommand}
              disabled={loading}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              {loading ? 'Sending...' : 'Send Command'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
