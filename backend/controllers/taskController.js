const Task = require("../models/Task");

// @desc    Get all tasks for the authenticated user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error("Task title is required");
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : "",
      priority: priority || "Medium",
      status: status || "Pending",
      dueDate: dueDate || null,
    });

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID (with ownership verification)
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error("Task not found");
    }

    // Verify ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to access this task");
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task (with ownership verification)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error("Task not found");
    }

    // Verify ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to update this task");
    }

    const { title, description, priority, status, dueDate } = req.body;

    if (title !== undefined && !title.trim()) {
      res.status(400);
      throw new Error("Task title cannot be empty");
    }

    const updates = {
      title: title !== undefined ? title.trim() : task.title,
      description: description !== undefined ? description.trim() : task.description,
      priority: priority || task.priority,
      status: status || task.status,
      dueDate: dueDate !== undefined ? (dueDate || null) : task.dueDate,
    };

    task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task (with ownership verification)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error("Task not found");
    }

    // Verify ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete this task");
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};