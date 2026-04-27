const express = require('express');
const router = express.Router();
const Horaire = require('../models/Horaire');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const horaires = await Horaire.find();
    res.json({ success: true, data: horaires });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
