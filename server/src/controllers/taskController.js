const Task = require('../models/Task');
const APIFeatures = require('../utils/apiFeatures');
const AppError = require('../utils/AppError');

// @desc    Get all tasks
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
    try {
        let filter = {};
        if (req.user.role !== 'admin') {
            filter = { user: req.user.id };
        }

        // Initialize APIFeatures
        const features = new APIFeatures(Task.find(filter), req.query)
            .filter()
            .sort()
            .limitFields()
            .paginate();

        const tasks = await features.query.populate('user', 'name email');

        res.status(200).json({
            success: true,
            results: tasks.length,
            data: tasks,
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(new AppError('Task not found', 404));
        }

        if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(new AppError('Not authorized to access this task', 403));
        }

        res.status(200).json({
            success: true,
            data: task,
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
    try {
        req.body.user = req.user.id;
        const task = await Task.create(req.body);

        res.status(201).json({
            success: true,
            data: task,
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
    try {
        let task = await Task.findById(req.params.id);

        if (!task) {
            return next(new AppError('Task not found', 404));
        }

        if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(new AppError('Not authorized to update this task', 403));
        }

        task = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json({
            success: true,
            data: task,
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete task (Soft Delete)
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return next(new AppError('Task not found', 404));
        }

        if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return next(new AppError('Not authorized to delete this task', 403));
        }

        // Soft delete
        task.isDeleted = true;
        await task.save();

        res.status(200).json({
            success: true,
            data: {},
        });
    } catch (err) {
        next(err);
    }
};
