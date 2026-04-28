import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Trash2, CheckCircle, Circle, Lock } from 'lucide-react';

const API_URL = 'http://localhost:5005/api';

export default function Dashboard() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [loading, setLoading] = useState(true);

  const fetchTodos = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/todos`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTodos(data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const { data } = await axios.post(`${API_URL}/todos`, { text, priority }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTodos([data, ...todos]);
      setText('');
      setPriority('Medium');
      toast.success('Task securely saved');
    } catch (err) {
      toast.error('Failed to add task');
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    try {
      const { data } = await axios.put(`${API_URL}/todos/${id}`, { completed: !currentStatus }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTodos(todos.map(t => (t._id === id ? data : t)));
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/todos/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTodos(todos.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="app-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-gradient">Your Secure Dashboard</h1>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <Lock size={16} /> Data is end-to-end encrypted with ChaCha20
          </p>
        </div>
      </div>

      {!loading && (
        <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', background: 'var(--card-bg)', padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Tasks</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{todos.length}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Pending</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>{todos.filter(t => !t.completed).length}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Completed</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>{todos.filter(t => t.completed).length}</div>
          </div>
        </div>
      )}

      <form onSubmit={handleAdd} style={{ display: 'flex', gap: '1rem', marginBottom: '3rem' }}>
        <input 
          type="text" 
          className="input-field" 
          style={{ flex: 1 }}
          placeholder="What needs to be done securely?" 
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <select 
          className="input-field" 
          style={{ width: '150px' }}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>
        <button type="submit" className="btn">
          <Plus size={20} /> Add Task
        </button>
      </form>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading securely...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {todos.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-muted)' }}>
              No tasks found. Start adding some!
            </div>
          ) : (
            todos.map((todo) => (
              <div 
                key={todo._id} 
                className="glass-card animate-fade-in" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  padding: '1.25rem',
                  opacity: todo.completed ? 0.6 : 1,
                  transition: 'opacity 0.2s ease'
                }}
              >
                <button 
                  onClick={() => toggleComplete(todo._id, todo.completed)}
                  style={{ background: 'none', border: 'none', color: todo.completed ? 'var(--success)' : 'var(--text-muted)', cursor: 'pointer', marginRight: '1rem', display: 'flex', alignItems: 'center' }}
                >
                  {todo.completed ? <CheckCircle size={24} /> : <Circle size={24} />}
                </button>
                <div style={{ flex: 1, textDecoration: todo.completed ? 'line-through' : 'none', fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {todo.text}
                  <span style={{
                    fontSize: '0.75rem',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    background: todo.priority === 'High' ? 'rgba(239, 68, 68, 0.2)' : todo.priority === 'Low' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    color: todo.priority === 'High' ? '#fca5a5' : todo.priority === 'Low' ? '#93c5fd' : '#fcd34d'
                  }}>
                    {todo.priority || 'Medium'}
                  </span>
                </div>
                <button 
                  onClick={() => handleDelete(todo._id)}
                  style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center' }}
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
