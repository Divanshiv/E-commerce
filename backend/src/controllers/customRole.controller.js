import CustomRole from '../models/CustomRole.js';
import Employee from '../models/Employee.js';

const MODULE_PERMISSIONS = [
  'product_management',
  'order_management',
  'user_management',
  'promotion_management',
  'report_management',
  'system_management',
  'support_management',
  'pos_management',
];

export const getRoles = async (req, res) => {
  try {
    const roles = await CustomRole.find().sort('name');
    const total = await CustomRole.countDocuments();
    res.json({ success: true, data: { roles, total, modules: MODULE_PERMISSIONS } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRole = async (req, res) => {
  try {
    const role = await CustomRole.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createRole = async (req, res) => {
  try {
    const { name, permissions, description } = req.body;
    const defaultPerms = {};
    MODULE_PERMISSIONS.forEach(m => { defaultPerms[m] = false; });

    const role = await CustomRole.create({
      name,
      description,
      permissions: { ...defaultPerms, ...permissions },
    });
    res.status(201).json({ success: true, data: role });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateRole = async (req, res) => {
  try {
    const { name, permissions, description, isActive } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (description !== undefined) update.description = description;
    if (isActive !== undefined) update.isActive = isActive;
    if (permissions !== undefined) update.permissions = permissions;

    const role = await CustomRole.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteRole = async (req, res) => {
  try {
    const employeesUsingRole = await Employee.countDocuments({ role: req.params.id });
    if (employeesUsingRole > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete role: ${employeesUsingRole} employee(s) are assigned to it`,
      });
    }
    const role = await CustomRole.findByIdAndDelete(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    res.json({ success: true, message: 'Role deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleRoleStatus = async (req, res) => {
  try {
    const role = await CustomRole.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: 'Role not found' });
    role.isActive = !role.isActive;
    await role.save();
    res.json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
