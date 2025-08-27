import React, { useState, useMemo } from 'react';
import { Bug, Lightbulb, Plus, ChevronLeft, Paperclip, X, Search, Filter, LogOut, User, Lock, MailCheck } from 'lucide-react';

// --- Mock Data ---
// In a real application, this data would come from a database like Firebase or a backend API.
const initialTickets = [
  {
    id: 'BUG-101',
    type: 'Bug',
    title: "Search bar returns no results for 'photosynthesis'",
    description: "When a student user searches for 'photosynthesis' on the Grade 7 Science page, the search bar shows a 'No results found' error, even though content with that keyword exists.",
    stepsToReproduce: "1. Log in as a student.\n2. Navigate to the 'Grade 7 Science' course.\n3. Type 'photosynthesis' into the search bar.\n4. Press Enter.",
    priority: 'High',
    status: 'New',
    reportedBy: 'Alice Johnson',
    date: '2025-08-26T10:00:00Z',
    url: '/science/grade7/photosynthesis',
    attachments: [{ name: 'screenshot-search-error.png', size: '128 KB' }],
    comments: [],
  },
  {
    id: 'FEAT-102',
    type: 'Feature',
    title: 'Add dark mode to the student dashboard',
    problem: 'The bright white background of the dashboard can cause eye strain for students who are studying late at night.',
    solution: 'Implementing a dark mode toggle would provide a more comfortable viewing experience during evening hours and can help reduce eye fatigue.',
    priority: 'Medium',
    status: 'Under Review',
    reportedBy: 'Bob Williams',
    date: '2025-08-25T14:30:00Z',
    attachments: [],
    comments: [
        { author: 'Dev Team', text: 'Good idea. We are looking into the technical requirements for this.', date: '2025-08-26T11:00:00Z' }
    ],
  },
  {
    id: 'BUG-103',
    type: 'Bug',
    title: 'User cannot upload profile picture larger than 2MB',
    description: 'When a user tries to upload a profile picture that is larger than 2MB, the upload fails without any error message. The loading spinner just spins indefinitely.',
    stepsToReproduce: "1. Go to user profile page.\n2. Click 'Edit Profile Picture'.\n3. Select an image file larger than 2MB.\n4. Click 'Upload'.",
    priority: 'Medium',
    status: 'In Progress',
    reportedBy: 'Charlie Brown',
    date: '2025-08-24T09:15:00Z',
    url: '/profile/edit',
    attachments: [],
    comments: [
        { author: 'Dev Team', text: 'I am working on this. The fix will include adding a clear error message and increasing the file size limit to 5MB.', date: '2025-08-25T16:00:00Z' }
    ],
  },
  {
    id: 'FEAT-104',
    type: 'Feature',
    title: 'Gamification: Add badges for course completion',
    problem: 'Student motivation can sometimes dip, especially in longer courses. There is no system to reward progress.',
    solution: 'Awarding students digital badges upon completing modules or entire courses would provide a sense of accomplishment and encourage them to continue learning.',
    priority: 'Low',
    status: 'Completed',
    reportedBy: 'Diana Prince',
    date: '2025-08-20T18:00:00Z',
    attachments: [{ name: 'badge-mockup.jpg', size: '256 KB' }],
    comments: [
        { author: 'Dev Team', text: 'This feature has been implemented and is now live!', date: '2025-08-26T12:00:00Z' }
    ],
  },
];


// --- Helper Components ---

const Modal = ({ children, title, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4 animate-fade-in">
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
      <header className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">{title}</h2>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors p-2 rounded-full">
          <X size={24} />
        </button>
      </header>
      <div className="overflow-y-auto p-6">
        {children}
      </div>
    </div>
  </div>
);

const InputField = ({ label, id, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
    <input id={id} {...props} className="block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition" />
  </div>
);

const TextareaField = ({ label, id, ...props }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
    <textarea id={id} {...props} className="block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition" rows="4"></textarea>
  </div>
);

const SelectField = ({ label, id, children, ...props }) => (
  <div>
    {label && <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>}
    <select id={id} {...props} className="block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition">
      {children}
    </select>
  </div>
);

const Button = ({ children, onClick, className = '', type = 'button' }) => (
  <button type={type} onClick={onClick} className={`px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 ease-in-out transform hover:scale-105 ${className}`}>
    {children}
  </button>
);


// --- Authentication Components ---
const Auth = ({ onLogin, onSignup, allowedDomain }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        try {
            if (isLoginView) {
                onLogin({ email, password });
            } else {
                if (!name) {
                    setError('Name is required for signup.');
                    return;
                }
                onSignup({ name, email, password });
            }
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-6 animate-fade-in">
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                        {isLoginView ? 'Welcome Back!' : 'Create Account'}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">
                        {isLoginView ? 'Sign in to continue to the tracker.' : `Use your @${allowedDomain} email to create an account.`}
                    </p>
                </div>

                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert"><p>{error}</p></div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLoginView && (
                        <InputField label="Full Name" id="name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your Name" required />
                    )}
                    <InputField label="Email Address" id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder={`you@${allowedDomain}`} required />
                    <InputField label="Password" id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
                    
                    <Button type="submit" className="w-full !py-3">
                        {isLoginView ? 'Login' : 'Sign Up'}
                    </Button>
                </form>

                <div className="text-center">
                    <button onClick={() => { setIsLoginView(!isLoginView); setError(''); }} className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                        {isLoginView ? 'Need an account? Sign up' : 'Already have an account? Login'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const EmailVerification = ({ onVerify, userEmail, onBack }) => {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        try {
            onVerify(code);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 space-y-6 animate-fade-in">
                <div className="text-center">
                    <MailCheck size={48} className="mx-auto text-blue-500" />
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-4">Verify Your Email</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">
                        A verification code has been sent to <strong>{userEmail}</strong>. Please enter the code below to complete your registration.
                    </p>
                     <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">(For this demo, check the developer console for the code).</p>
                </div>

                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert"><p>{error}</p></div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <InputField label="Verification Code" id="code" type="text" value={code} onChange={e => setCode(e.target.value)} placeholder="Enter 6-digit code" required />
                    <Button type="submit" className="w-full !py-3">Verify Account</Button>
                </form>
                <div className="text-center">
                    <button onClick={onBack} className="text-sm font-medium text-gray-600 hover:text-gray-500 dark:text-gray-400 dark:hover:text-gray-300">
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
};


// --- Form Components ---

const BugForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({ title: '', description: '', stepsToReproduce: '', priority: 'Medium', url: '' });
  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description || !formData.stepsToReproduce) {
      alert('Please fill in all required fields.'); return;
    }
    onSubmit({ ...formData, type: 'Bug' });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <InputField label="Title" id="title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g., Login button not working on Chrome" required />
      <TextareaField label="Description" id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Describe the issue in detail. What were you trying to do?" required />
      <TextareaField label="Steps to Reproduce" id="stepsToReproduce" name="stepsToReproduce" value={formData.stepsToReproduce} onChange={handleChange} placeholder="1. Go to the login page&#10;2. Enter credentials&#10;3. Click login" required />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SelectField label="Priority" id="priority" name="priority" value={formData.priority} onChange={handleChange}><option>High</option><option>Medium</option><option>Low</option></SelectField>
        <InputField label="URL / Page Link" id="url" name="url" value={formData.url} onChange={handleChange} placeholder="e.g., /dashboard/settings" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attachments</label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center"><Paperclip className="mx-auto h-12 w-12 text-gray-400" /><p className="pl-1 text-sm text-gray-600 dark:text-gray-400">Drag & drop or click to upload (not functional)</p></div>
        </div>
      </div>
      <div className="flex justify-end space-x-4 pt-4">
        <button type="button" onClick={onCancel} className="px-6 py-3 font-semibold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancel</button>
        <Button type="submit">Submit Bug Report</Button>
      </div>
    </form>
  );
};

const FeatureForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({ title: '', problem: '', solution: '', priority: 'Medium' });
  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.problem) { alert('Please fill in the title and problem fields.'); return; }
    onSubmit({ ...formData, type: 'Feature' });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <InputField label="Feature Title" id="title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g., Add dark mode" required />
      <TextareaField label="What problem would this solve?" id="problem" name="problem" value={formData.problem} onChange={handleChange} placeholder="e.g., The current bright screen causes eye strain at night." required />
      <TextareaField label="How would this help you? (Optional)" id="solution" name="solution" value={formData.solution} onChange={handleChange} placeholder="e.g., It would make studying late more comfortable." />
      <SelectField label="Priority" id="priority" name="priority" value={formData.priority} onChange={handleChange}><option>High</option><option>Medium</option><option>Low</option></SelectField>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attachments (Mockups, etc.)</label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center"><Paperclip className="mx-auto h-12 w-12 text-gray-400" /><p className="pl-1 text-sm text-gray-600 dark:text-gray-400">Upload mockups or examples (not functional)</p></div>
        </div>
      </div>
      <div className="flex justify-end space-x-4 pt-4">
        <button type="button" onClick={onCancel} className="px-6 py-3 font-semibold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors">Cancel</button>
        <Button type="submit">Submit Feature Request</Button>
      </div>
    </form>
  );
};


// --- View Components ---

const TicketDetails = ({ ticket, onBack, onUpdateTicket, onAddComment, currentUser }) => {
    const [newComment, setNewComment] = useState('');
    const handleStatusChange = (e) => onUpdateTicket(ticket.id, { status: e.target.value });

    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (newComment.trim()) {
            onAddComment(ticket.id, { author: currentUser.name, text: newComment, date: new Date().toISOString() });
            setNewComment('');
        }
    };
    
    const priorityColor = { High: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
    
    return (
        <div className="p-4 sm:p-6 md:p-8 animate-fade-in">
            <button onClick={onBack} className="flex items-center text-blue-600 dark:text-blue-400 hover:underline mb-6 font-semibold"><ChevronLeft size={20} className="mr-1" />Back to Dashboard</button>
            <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden">
                <header className="p-6 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">{ticket.type === 'Bug' ? <Bug className="text-red-500" /> : <Lightbulb className="text-yellow-500" />}<span className="text-sm font-bold text-gray-500 dark:text-gray-400">{ticket.id}</span></div>
                            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{ticket.title}</h1>
                        </div>
                        <div className="flex items-center gap-4 flex-shrink-0">
                             <span className={`px-3 py-1 text-sm font-bold rounded-full ${priorityColor[ticket.priority]}`}>{ticket.priority}</span>
                             <SelectField id="status" value={ticket.status} onChange={handleStatusChange} className="!p-1.5 !text-sm !font-bold"><option>New</option><option>Under Review</option><option>In Progress</option><option>Ready for Testing</option><option>Completed</option></SelectField>
                        </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">Reported by <strong>{ticket.reportedBy}</strong> on {new Date(ticket.date).toLocaleDateString()}</p>
                </header>
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        {ticket.type === 'Bug' ? (<><DetailSection title="Description" content={ticket.description} /><DetailSection title="Steps to Reproduce" content={ticket.stepsToReproduce} preformatted />{ticket.url && <DetailSection title="URL" content={ticket.url} isLink />}</>) : (<><DetailSection title="Problem Statement" content={ticket.problem} /><DetailSection title="Proposed Solution" content={ticket.solution} /></>)}
                        {ticket.attachments && ticket.attachments.length > 0 && (<div><h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">Attachments</h3><div className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg"><Paperclip className="text-gray-500" /><span className="text-sm font-medium text-gray-700 dark:text-gray-300">{ticket.attachments[0].name} ({ticket.attachments[0].size})</span></div></div>)}
                    </div>
                    <div className="md:col-span-1"><div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg"><h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Comments</h3><div className="space-y-4 max-h-60 overflow-y-auto pr-2">{ticket.comments.length > 0 ? ticket.comments.map((c, i) => (<div key={i} className="text-sm"><p className="font-bold text-gray-700 dark:text-gray-300">{c.author}</p><p className="text-gray-600 dark:text-gray-400">{c.text}</p><p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{new Date(c.date).toLocaleString()}</p></div>)) : <p className="text-sm text-gray-500 dark:text-gray-400">No comments yet.</p>}</div><form onSubmit={handleCommentSubmit} className="mt-4"><TextareaField id="newComment" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Add a comment..." className="!text-sm" rows="2" /><button type="submit" className="mt-2 w-full px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Add Comment</button></form></div></div>
                </div>
            </div>
        </div>
    );
};

const DetailSection = ({ title, content, preformatted = false, isLink = false }) => (
    <div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">{title}</h3>
        {preformatted ? (<pre className="text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 p-4 rounded-lg whitespace-pre-wrap font-sans text-sm">{content}</pre>) : isLink ? (<a href={content} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline break-all">{content}</a>) : (<p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{content}</p>)}
    </div>
);


const Dashboard = ({ tickets, onNewBug, onNewFeature, onSelectTicket, currentUser, onLogout }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [typeFilter, setTypeFilter] = useState('All');
    
    const priorityColor = { High: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200', Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200', Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' };
    const statusColor = { New: 'border-blue-500', 'Under Review': 'border-purple-500', 'In Progress': 'border-orange-500', 'Ready for Testing': 'border-teal-500', Completed: 'border-gray-500' };

    const filteredTickets = useMemo(() => tickets.filter(t => (statusFilter === 'All' || t.status === statusFilter) && (typeFilter === 'All' || t.type === typeFilter) && (t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.id.toLowerCase().includes(searchTerm.toLowerCase()))).sort((a, b) => new Date(b.date) - new Date(a.date)), [tickets, searchTerm, statusFilter, typeFilter]);

    return (
        <div className="p-4 sm:p-6 md:p-8">
            <header className="mb-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Tracker Dashboard</h1>
                        <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">Welcome, {currentUser.name}!</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button onClick={onNewBug} className="bg-red-600 hover:bg-red-700 focus:ring-red-500"><Bug size={20} className="inline-block mr-2" />Report a Bug</Button>
                        <Button onClick={onNewFeature} className="bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-500"><Lightbulb size={20} className="inline-block mr-2" />Request a Feature</Button>
                        <button onClick={onLogout} className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"><LogOut size={20} /></button>
                    </div>
                </div>
            </header>
            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl shadow-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                    <div className="relative"><label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search</label><Search size={20} className="absolute left-3 top-9 text-gray-400" /><input type="text" id="search" placeholder="Search by title or ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700" /></div>
                    <div><label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label><SelectField id="statusFilter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All</option><option>New</option><option>Under Review</option><option>In Progress</option><option>Ready for Testing</option><option>Completed</option></SelectField></div>
                    <div><label htmlFor="typeFilter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label><SelectField id="typeFilter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}><option>All</option><option>Bug</option><option>Feature</option></SelectField></div>
                    <div className="text-right"><p className="text-sm font-medium text-gray-600 dark:text-gray-400">Showing {filteredTickets.length} of {tickets.length} tickets</p></div>
                </div>
            </div>
            <div className="space-y-4">
                {filteredTickets.length > 0 ? (filteredTickets.map(ticket => (<div key={ticket.id} onClick={() => onSelectTicket(ticket)} className={`bg-white dark:bg-gray-800 shadow-lg rounded-xl p-5 cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border-l-4 ${statusColor[ticket.status]}`}><div className="flex flex-wrap items-start justify-between gap-4"><div className="flex-1"><div className="flex items-center gap-3 mb-2">{ticket.type === 'Bug' ? <Bug className="text-red-500" /> : <Lightbulb className="text-yellow-500" />}<span className="font-bold text-gray-800 dark:text-gray-200">{ticket.title}</span></div><p className="text-sm text-gray-500 dark:text-gray-400">ID: {ticket.id} &bull; Reported by {ticket.reportedBy}</p></div><div className="flex items-center gap-4 text-sm text-right"><span className={`px-3 py-1 font-bold rounded-full ${priorityColor[ticket.priority]}`}>{ticket.priority}</span><div className="w-32 text-center"><span className={`px-3 py-1 font-bold rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 ${ticket.status === 'Completed' ? 'line-through' : ''}`}>{ticket.status}</span></div></div></div></div>))) : (<div className="text-center py-16"><Filter size={48} className="mx-auto text-gray-400" /><h3 className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">No Tickets Found</h3><p className="mt-1 text-gray-500">Try adjusting your search or filter criteria.</p></div>)}
            </div>
        </div>
    );
};

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState('auth'); // 'auth', 'verify', 'dashboard', 'bug_form', 'feature_form', 'details'
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]); // Stores mock user data
  const [userToVerify, setUserToVerify] = useState(null); // Temp store for user signing up
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const ALLOWED_DOMAIN = 'innospace.tech';
  const DEMO_VERIFICATION_CODE = '123456';

  // --- Auth Handlers ---
  const handleLogin = ({ email, password }) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      setView('dashboard');
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const handleSignup = ({ name, email, password }) => {
    const emailDomain = email.split('@')[1];
    if (emailDomain?.toLowerCase() !== ALLOWED_DOMAIN) {
      throw new Error(`Access is restricted. Please use an email with the @${ALLOWED_DOMAIN} domain.`);
    }
    if (users.some(u => u.email === email)) {
      throw new Error('An account with this email already exists.');
    }
    
    // In a real app, you would send an email. Here we simulate it.
    console.log(`--- EMAIL VERIFICATION SIMULATION ---`);
    console.log(`To: ${email}`);
    console.log(`Your verification code is: ${DEMO_VERIFICATION_CODE}`);
    console.log(`------------------------------------`);

    setUserToVerify({ name, email, password });
    setView('verify');
  };

  const handleVerification = (code) => {
    if (code === DEMO_VERIFICATION_CODE) {
        // Verification successful, create user and log in
        const newUser = userToVerify;
        setUsers([...users, newUser]);
        setCurrentUser(newUser);
        setUserToVerify(null);
        setView('dashboard');
    } else {
        throw new Error('Invalid verification code. Please try again.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('auth');
  };

  // --- Ticket Handlers ---
  const handleAddTicket = (ticketData) => {
    const newTicket = { ...ticketData, id: `${ticketData.type === 'Bug' ? 'BUG' : 'FEAT'}-${Math.floor(100 + Math.random() * 900)}`, status: 'New', reportedBy: currentUser.name, date: new Date().toISOString(), attachments: [], comments: [] };
    setTickets(prevTickets => [newTicket, ...prevTickets]);
    setView('dashboard');
  };

  const handleUpdateTicket = (ticketId, updates) => {
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, ...updates } : t));
    if (selectedTicket && selectedTicket.id === ticketId) { setSelectedTicket(prev => ({ ...prev, ...updates })); }
  };
  
  const handleAddComment = (ticketId, comment) => {
    setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, comments: [...t.comments, comment] } : t));
    if (selectedTicket && selectedTicket.id === ticketId) { setSelectedTicket(prev => ({ ...prev, comments: [...prev.comments, comment] })); }
  };

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setView('details');
  };

  // --- Render Logic ---
  const renderPage = () => {
    switch (view) {
        case 'auth':
            return <Auth onLogin={handleLogin} onSignup={handleSignup} allowedDomain={ALLOWED_DOMAIN} />;
        case 'verify':
            return <EmailVerification onVerify={handleVerification} userEmail={userToVerify?.email} onBack={() => setView('auth')} />;
        case 'details':
            return <TicketDetails ticket={selectedTicket} onBack={() => setView('dashboard')} onUpdateTicket={handleUpdateTicket} onAddComment={handleAddComment} currentUser={currentUser} />;
        case 'dashboard':
        case 'bug_form':
        case 'feature_form':
        default:
            return (
                <>
                    <Dashboard tickets={tickets} onNewBug={() => setView('bug_form')} onNewFeature={() => setView('feature_form')} onSelectTicket={handleSelectTicket} currentUser={currentUser} onLogout={handleLogout} />
                    {view === 'bug_form' && <Modal title="Report a New Bug" onClose={() => setView('dashboard')}><BugForm onSubmit={handleAddTicket} onCancel={() => setView('dashboard')} /></Modal>}
                    {view === 'feature_form' && <Modal title="Request a New Feature" onClose={() => setView('dashboard')}><FeatureForm onSubmit={handleAddTicket} onCancel={() => setView('dashboard')} /></Modal>}
                </>
            );
    }
  };
  
  return (
    <main className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen font-sans">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
          body { font-family: 'Inter', sans-serif; }
          .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
          @keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        `}</style>
      
      {renderPage()}

      {view === 'dashboard' && <div className="absolute top-0 right-0 p-4 text-xs text-gray-400">v1.3.1</div>}
    </main>
  );
}
