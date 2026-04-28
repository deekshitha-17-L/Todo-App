const Todo = require("../models/Todo");
const { redisClient } = require("../utils/redis");

exports.getTodos = async (req, res) => {
  try {
    const cacheKey = `todos:${req.userId}`;
    
    // Check Redis cache first
    const cachedTodos = await redisClient.get(cacheKey);
    if (cachedTodos) {
      return res.json(JSON.parse(cachedTodos));
    }

    // Not in cache, fetch from DB
    const todos = await Todo.find({ userId: req.userId }).sort({ createdAt: -1 });
    
    // Decrypt the text before sending to frontend
    const decryptedTodos = todos.map(todo => ({
      _id: todo._id,
      text: todo.getDecryptedText(),
      completed: todo.completed,
      priority: todo.priority || 'Medium',
      createdAt: todo.createdAt
    }));

    // Cache the decrypted list in Redis (expiry 1 hr)
    await redisClient.setEx(cacheKey, 3600, JSON.stringify(decryptedTodos));

    res.json(decryptedTodos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTodo = async (req, res) => {
  try {
    const { text, priority } = req.body;
    if (!text) return res.status(400).json({ error: "Text is required" });

    // Encryption happens automatically via Mongoose pre-save middleware
    const todo = await Todo.create({ userId: req.userId, text, priority: priority || 'Medium' });

    // Invalidate Cache
    await redisClient.del(`todos:${req.userId}`);

    res.status(201).json({
      _id: todo._id,
      text: todo.getDecryptedText(),
      completed: todo.completed,
      priority: todo.priority,
      createdAt: todo.createdAt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, completed, priority } = req.body;

    const todo = await Todo.findOne({ _id: id, userId: req.userId });
    if (!todo) return res.status(404).json({ error: "Todo not found" });

    if (text !== undefined) todo.text = text; // Will be re-encrypted
    if (completed !== undefined) todo.completed = completed;
    if (priority !== undefined) todo.priority = priority;

    await todo.save();

    // Invalidate Cache
    await redisClient.del(`todos:${req.userId}`);

    res.json({
      _id: todo._id,
      text: todo.getDecryptedText(),
      completed: todo.completed,
      priority: todo.priority,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;
    await Todo.findOneAndDelete({ _id: id, userId: req.userId });

    // Invalidate Cache
    await redisClient.del(`todos:${req.userId}`);

    res.json({ message: "Todo deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
