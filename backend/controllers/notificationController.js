import Notification from '../models/Notification.js';

// @desc    Get notifications for current user/role
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  try {
    const role = req.user.role;
    const query =
      role === 'admin'
        ? {}
        : {
            $or: [
              { recipientRole: 'all' },
              { recipientRole: role },
              { recipientId: req.user._id },
            ],
          };

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    next(error);
  }
};

// @desc    Create broadcast notification
// @route   POST /api/notifications
// @access  Private (Admin)
export const createNotification = async (req, res, next) => {
  try {
    const { title, message, type, recipientRole, recipientId } = req.body;

    const notification = await Notification.create({
      title,
      message,
      type: type || 'info',
      recipientRole: recipientRole || 'all',
      recipientId: recipientId || null,
    });

    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Send SOS distress notification (when driver has no active trip)
// @route   POST /api/notifications/sos
// @access  Private (Driver / Admin)
export const createDriverSosNotification = async (req, res, next) => {
  try {
    const { reason, note, vanPlate, coords } = req.body;
    const details = note?.trim() ? `${reason || 'Emergency Distress'} — ${note.trim()}` : reason || 'Emergency Distress';
    const latStr = coords?.lat !== undefined ? Number(coords.lat).toFixed(4) : '27.8740';
    const lngStr = coords?.lng !== undefined ? Number(coords.lng).toFixed(4) : '69.2925';

    const notification = await Notification.create({
      recipientRole: 'admin',
      title: `EMERGENCY SOS ALERT (${vanPlate || 'Assigned Van'})`,
      message: `${req.user.name} triggered SOS: "${details}" at [${latStr}, ${lngStr}].`,
      type: 'danger',
    });

    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private (Admin)
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.status(200).json({ success: true, message: 'Notification removed.' });
  } catch (error) {
    next(error);
  }
};
