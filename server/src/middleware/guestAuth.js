const validateGuestToken = (req, res, next) => {
  const guestToken = req.header("x-guest-token");

  if (!guestToken || typeof guestToken !== "string" || !guestToken.trim()) {
    return res.status(401).json({ error: "Guest session required." });
  }

  req.guest = {
    token: guestToken.trim(),
    role: "GUEST",
  };

  return next();
};

module.exports = {
  validateGuestToken,
};
