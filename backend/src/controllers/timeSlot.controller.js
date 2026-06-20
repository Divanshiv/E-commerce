import TimeSlot from '../models/TimeSlot.js';

export const getTimeSlots = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const slots = await TimeSlot.find(filter).sort('sortOrder');
    const total = await TimeSlot.countDocuments(filter);
    res.json({ success: true, data: { slots, total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.create(req.body);
    res.status(201).json({ success: true, data: slot });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!slot) return res.status(404).json({ success: false, message: 'Time slot not found' });
    res.json({ success: true, data: slot });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findByIdAndDelete(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Time slot not found' });
    res.json({ success: true, message: 'Time slot deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleTimeSlotStatus = async (req, res) => {
  try {
    const slot = await TimeSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Time slot not found' });
    slot.isActive = !slot.isActive;
    await slot.save();
    res.json({ success: true, data: slot });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
