
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/tasks'

// Get today's date in YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('All')

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch tasks')
      }

      const data = await response.json()
      setTasks(Array.isArray(data) ? data : data.tasks || [])
    } catch (error) {
      console.error(error)
      alert('Could not connect to backend. Check your server.')
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Clear form
  const resetForm = () => {
    setTitle('')
    setDescription('')
    setDueDate('')
    setPriority('Medium')
    setEditingId(null)
  }

  // Add or update task
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim()) {
      alert('Please enter a task title')
      return
    }

    // Prevent past dates
    if (dueDate && dueDate < getTodayDate()) {
      alert('Please select today or a future date')
      return
    }

    const existingTask = tasks.find(
      task => task._id === editingId
    )

    const taskData = {
      title: title.trim(),
      description,
      dueDate,
      priority,
      status: existingTask?.status || 'Pending'
    }

    try {
      setLoading(true)

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(taskData)
        }
      )

      if (!response.ok) {
        throw new Error('Task operation failed')
      }

      alert(editingId ? 'Task updated successfully!' : 'Task added successfully!')

      resetForm()
      await fetchTasks()

    } catch (error) {
      console.error(error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  // Edit task
  const handleEdit = (task) => {
    setTitle(task.title)
    setDescription(task.description || '')
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '')
    setPriority(task.priority || 'Medium')
    setEditingId(task._id)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Unable to delete task')
      }

      alert('Task deleted successfully!')
      await fetchTasks()

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Change task status
  const handleStatus = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...task,
          status: task.status === 'Completed'
            ? 'Pending'
            : 'Completed'
        })
      })

      if (!response.ok) {
        throw new Error('Unable to update task status')
      }

      await fetchTasks()

    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    if (filter === 'Pending') {
      return task.status === 'Pending'
    }

    if (filter === 'Completed') {
      return task.status === 'Completed'
    }

    return true
  })

  return (
    <div className="app">

      <header>
        <h1>Student Task Manager</h1>
        <p>
          Organize your studies. Manage your tasks. Achieve your goals.
        </p>
      </header>

      <main>

        {/* Add Task Form */}
        <section className="task-form">

          <h2>{editingId ? 'Edit Task' : 'Add New Task'}</h2>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Due Date</label>

            <input
              type="date"
              value={dueDate}
              min={getTodayDate()}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <label>Priority</label>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <button type="submit" disabled={loading}>
              {loading
                ? 'Saving...'
                : editingId
                  ? 'Update Task'
                  : 'Add Task'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}

          </form>

        </section>

        {/* Task List */}
        <section className="task-list">

          <h2>My Tasks ({filteredTasks.length})</h2>

          {/* Filter Buttons */}
          <div className="filter-buttons">

            <button
              className={filter === 'All' ? 'active' : ''}
              onClick={() => setFilter('All')}
            >
              All Tasks
            </button>

            <button
              className={filter === 'Pending' ? 'active' : ''}
              onClick={() => setFilter('Pending')}
            >
              Pending
            </button>

            <button
              className={filter === 'Completed' ? 'active' : ''}
              onClick={() => setFilter('Completed')}
            >
              Completed
            </button>

          </div>

          {filteredTasks.length === 0 ? (

            <p>No tasks available. Add your first task!</p>

          ) : (

            filteredTasks.map(task => (

              <div className="task-card" key={task._id}>

                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <p>
                  Due Date: {
                    task.dueDate
                      ? task.dueDate.slice(0, 10)
                      : 'Not set'
                  }
                </p>

                <p>Priority: {task.priority}</p>

                <p>Status: {task.status}</p>

                <button onClick={() => handleStatus(task)}>
                  Mark as {
                    task.status === 'Completed'
                      ? 'Pending'
                      : 'Completed'
                  }
                </button>

                <button onClick={() => handleEdit(task)}>
                  Edit
                </button>

                <button onClick={() => handleDelete(task._id)}>
                  Delete
                </button>

              </div>

            ))

          )}

        </section>

      </main>

    </div>
  )
}

export default App
