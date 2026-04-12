const { getAssistantReply } = require("../services/aiAssistant.service");

const chat = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }

    const result = await getAssistantReply({
      user: req.user,
      message: message.trim(),
    });

    return res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chat,
};
