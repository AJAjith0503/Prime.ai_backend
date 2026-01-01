import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';
import { Trash2, Edit2, Plus, CheckCircle, Clock, Search, Filter } from 'lucide-react';

const Dashboard = () => {
    const { user, api } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('tasks');
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'pending',
    });

    useEffect(() => {
        fetchTasks();
        if (user.role === 'admin') fetchUsers();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data.data);
            setLoading(false);
        } catch (error) {
            toast.error('Failed to fetch tasks');
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const res = await api.get('/auth/users');
            setUsers(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch users');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await api.delete(`/tasks/${id}`);
                setTasks(tasks.filter((task) => task._id !== id));
                toast.success('Task deleted successfully');
            } catch (error) {
                toast.error('Failed to delete task');
            }
        }
    };

    const handleUpdateStatus = async (id, currentStatus) => {
        const statusMap = {
            'pending': 'in-progress',
            'in-progress': 'completed',
            'completed': 'pending'
        };
        const newStatus = statusMap[currentStatus];

        try {
            const res = await api.put(`/tasks/${id}`, { status: newStatus });
            setTasks(tasks.map((task) => (task._id === id ? res.data.data : task)));
            toast.success(`Task moved to ${newStatus}`);
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const onChange = (e) =>
        setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/tasks', formData);
            setTasks([...tasks, res.data.data]);
            setShowModal(false);
            setFormData({ title: '', description: '', status: 'pending' });
            toast.success('Task created successfully');
        } catch (error) {
            toast.error('Failed to create task');
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100/50 text-green-700 border-green-200';
            case 'in-progress':
                return 'bg-yellow-100/50 text-yellow-700 border-yellow-200';
            default:
                return 'bg-gray-100/50 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen mesh-bg pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
                        <p className="mt-2 text-lg text-gray-600">
                            Welcome back, {user.name.split(' ')[0]}! Keep track of your progress.
                        </p>
                    </div>
                    <div className="flex gap-4">
                        {user.role === 'admin' && (
                            <div className="flex bg-white/50 p-1 rounded-full border border-white/20">
                                <button
                                    onClick={() => setActiveTab('tasks')}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'tasks' ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}
                                >
                                    Tasks
                                </button>
                                <button
                                    onClick={() => setActiveTab('users')}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-primary text-white shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}
                                >
                                    Users
                                </button>
                            </div>
                        )}
                        <button
                            onClick={() => setShowModal(true)}
                            className="group flex items-center px-6 py-3 bg-primary text-white rounded-full hover:bg-primary-dark transition-all shadow-lg hover:shadow-primary/40 transform hover:-translate-y-0.5"
                        >
                            <Plus size={20} className="mr-2 group-hover:rotate-90 transition-transform" />
                            Create Task
                        </button>
                    </div>
                </div>

                {activeTab === 'tasks' ? (
                    loading ? (
                        <div className="flex justify-center items-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="text-center py-20 bg-white/60 backdrop-blur-md rounded-3xl shadow-sm border border-dashed border-gray-300 animate-fade-in">
                            <div className="mx-auto h-16 w-16 text-gray-400 mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                                <Filter size={32} />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900">No tasks found</h3>
                            <p className="mt-1 text-gray-500">Get started by creating your first task above.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
                            {tasks.map((task) => (
                                <div
                                    key={task._id}
                                    className="group bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-white/50 p-6 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-100 hover:-translate-y-1 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                    <div className="flex justify-between items-start mb-4">
                                        <button
                                            onClick={() => handleUpdateStatus(task._id, task.status)}
                                            className={`px-3 py-1 text-xs font-bold rounded-full uppercase border tracking-wider transition-colors ${getStatusStyle(task.status)}`}
                                        >
                                            {task.status}
                                        </button>

                                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleDelete(task._id)}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-800 mb-3 leading-tight group-hover:text-primary transition-colors">
                                        {task.title}
                                    </h3>

                                    <p className="text-gray-600 mb-6 line-clamp-3 text-sm leading-relaxed">
                                        {task.description}
                                    </p>

                                    <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-4 mt-auto">
                                        <div className="flex items-center">
                                            <Clock size={14} className="mr-1.5" />
                                            {new Date(task.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </div>
                                        {user.role === 'admin' && (
                                            <div className="flex items-center bg-indigo-50 px-2 py-1 rounded-md text-indigo-600 font-medium">
                                                <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                                                {task.user.name.split(' ')[0]}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl border border-white/50 overflow-hidden animate-fade-in">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-900 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-900 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-900 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-900 uppercase tracking-wider">Joined</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase border ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* Modern Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 transform transition-all scale-100 animate-slide-up border border-gray-100 relative overflow-hidden">

                        {/* Decoration */}
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary to-secondary"></div>

                        <h2 className="text-2xl font-bold mb-6 text-gray-800">New Task</h2>
                        <form onSubmit={onSubmit}>
                            <div className="mb-5">
                                <label className="block text-gray-700 text-sm font-semibold mb-2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={onChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                    placeholder="What needs to be done?"
                                    required
                                />
                            </div>
                            <div className="mb-5">
                                <label className="block text-gray-700 text-sm font-semibold mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={onChange}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none"
                                    rows="4"
                                    placeholder="Add some details..."
                                    required
                                ></textarea>
                            </div>
                            <div className="mb-8">
                                <label className="block text-gray-700 text-sm font-semibold mb-2">
                                    Initial Status
                                </label>
                                <div className="relative">
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={onChange}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all appearance-none"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-3 text-gray-500 font-medium hover:text-gray-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-3 bg-primary text-white font-semibold rounded-xl hover:bg-primary-dark shadow-md hover:shadow-lg hover:shadow-indigo-200 transition-all transform hover:-translate-y-0.5"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
