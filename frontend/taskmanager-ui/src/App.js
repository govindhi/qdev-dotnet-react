import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5183/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    priority: 'Medium', 
    dueDate: '' 
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched tasks:', data);
        setTasks(data);
      } else {
        console.error('Failed to fetch tasks:', response.status);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title || !newTask.dueDate) {
      alert('Please fill in title and due date');
      return;
    }
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate + 'T00:00:00.000Z',
          isCompleted: false
        })
      });
      
      if (response.ok) {
        setNewTask({ title: '', description: '', priority: 'Medium', dueDate: '' });
        fetchTasks();
      } else {
        const errorText = await response.text();
        console.error('Failed to create task:', response.status, errorText);
      }
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const toggleTask = async (id, task) => {
    try {
      const updatedTask = {
        title: task.title || '',
        description: task.description || '',
        priority: task.priority || 'Medium',
        dueDate: task.dueDate || new Date().toISOString(),
        isCompleted: !task.isCompleted
      };
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTask)
      });
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  return (
    <div className="App">
      <h1>Task Manager</h1>
      
      <form onSubmit={createTask} className="task-form">
        <input
          type="text"
          placeholder="Task title"
          value={newTask.title}
          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={newTask.description}
          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
        />
        <select
          value={newTask.priority}
          onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <input
          type="date"
          value={newTask.dueDate}
          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
          required
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="tasks">
        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="no-tasks">No tasks found. Add a task to get started!</div>
        ) : (
          tasks.map(task => {
            console.log('Rendering task:', task);
            return (
          <div key={task.id} className={`task ${task.isCompleted ? 'completed' : ''} priority-${(task.priority || 'medium').toLowerCase()}`}>
            <div>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <div className="task-meta">
                <span className="priority">Priority: {task.priority || 'Medium'}</span>
                <span className="due-date">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span>
              </div>
            </div>
            <div className="task-actions">
              <button onClick={() => toggleTask(task.id, task)}>
                {task.isCompleted ? 'Undo' : 'Complete'}
              </button>
              <button onClick={() => deleteTask(task.id)}>Delete</button>
            </div>
          </div>
          );
          })
        )}
      </div>
    </div>
  );
}

export default App;