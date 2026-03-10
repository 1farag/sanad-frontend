import React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { BrainCircuit } from "lucide-react"

export function CreateProjectModal({ 
  open, 
  onOpenChange, 
  onSubmit, 
  loading 
}: { 
  open: boolean, 
  onOpenChange: (open: boolean) => void,
  onSubmit: (data: any) => void,
  loading: boolean
}) {
  const [formData, setFormData] = React.useState({
    name: '',
    budget: '',
    duration: '',
    details: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      budget: parseFloat(formData.budget),
      duration: parseInt(formData.duration),
      details: formData.details
    });
    setFormData({ name: '', budget: '', duration: '', details: '' });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-surface-hover">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-accent-500" />
            Create AI-Managed Project
          </DialogTitle>
          <DialogDescription>
            Enter the details of your new project. SANAD AI will analyze it immediately.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-secondary">Project Name</label>
            <Input 
              required 
              placeholder="e.g. Riyadh Metro Setup" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary">Budget (SAR)</label>
              <Input 
                required 
                type="number" 
                placeholder="500000" 
                value={formData.budget}
                onChange={e => setFormData({...formData, budget: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary">Duration (Months)</label>
              <Input 
                required 
                type="number" 
                placeholder="6" 
                value={formData.duration}
                onChange={e => setFormData({...formData, duration: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-secondary">Project Context for AI</label>
            <Textarea 
              required 
              placeholder="Describe the project goals, risks, and dependencies..." 
              value={formData.details}
              onChange={e => setFormData({...formData, details: e.target.value})}
              className="h-24 resize-none"
            />
          </div>
          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? "Initializing..." : "Launch Project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}