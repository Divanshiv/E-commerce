import BusinessSetting from '../models/BusinessSetting.js';

const getVal = async (key) => {
  const setting = await BusinessSetting.findOne({ key });
  return setting ? setting.value : null;
};

const setVal = async (key, value, group = 'general', description = '', isPublic = false) => {
  await BusinessSetting.findOneAndUpdate(
    { key },
    { value, group, description, isPublic },
    { upsert: true, new: true },
  );
};

export const getSettings = async (req, res) => {
  try {
    const { group } = req.query;
    const filter = group ? { group } : {};
    const settings = await BusinessSetting.find(filter).sort('key');
    const result = {};
    settings.forEach(s => { result[s.key] = s.value; });
    res.json({ success: true, data: { settings, result } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSetting = async (req, res) => {
  try {
    const { key, value, group, description } = req.body;
    await setVal(key, value, group, description);
    res.json({ success: true, message: 'Setting updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateSettingsBulk = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const s of settings) {
      await setVal(s.key, s.value, s.group, s.description);
    }
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Store setup
export const getStoreSetup = async (req, res) => {
  try {
    const data = {
      storeName: await getVal('store_name'),
      storeEmail: await getVal('store_email'),
      storePhone: await getVal('store_phone'),
      storeAddress: await getVal('store_address'),
      storeLogo: await getVal('store_logo'),
      storeFavicon: await getVal('store_favicon'),
      currency: await getVal('currency'),
      currencySymbol: await getVal('currency_symbol'),
      timezone: await getVal('timezone'),
      language: await getVal('language'),
      productSetup: await getVal('product_setup'),
      orderSetup: await getVal('order_setup'),
      customerSetup: await getVal('customer_setup'),
      selfPickup: await getVal('self_pickup'),
      guestCheckout: await getVal('guest_checkout'),
      phoneVerification: await getVal('phone_verification'),
      emailVerification: await getVal('email_verification'),
      maintenanceMode: await getVal('maintenance_mode'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStoreSetup = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'store');
    }
    res.json({ success: true, message: 'Store setup updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Mail config
export const getMailConfig = async (req, res) => {
  try {
    const data = {
      mailHost: await getVal('mail_host'),
      mailPort: await getVal('mail_port'),
      mailUsername: await getVal('mail_username'),
      mailPassword: await getVal('mail_password'),
      mailEncryption: await getVal('mail_encryption'),
      mailFromAddress: await getVal('mail_from_address'),
      mailFromName: await getVal('mail_from_name'),
      mailStatus: await getVal('mail_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMailConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'mail');
    }
    res.json({ success: true, message: 'Mail config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// SMS config
export const getSMSConfig = async (req, res) => {
  try {
    const data = {
      smsGateway: await getVal('sms_gateway'),
      smsKey: await getVal('sms_key'),
      smsSecret: await getVal('sms_secret'),
      smsSenderId: await getVal('sms_sender_id'),
      smsStatus: await getVal('sms_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSMSConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'sms');
    }
    res.json({ success: true, message: 'SMS config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Firebase config
export const getFirebaseConfig = async (req, res) => {
  try {
    const data = {
      firebaseServerKey: await getVal('firebase_server_key'),
      firebaseSenderId: await getVal('firebase_sender_id'),
      firebaseApiKey: await getVal('firebase_api_key'),
      firebaseAuthDomain: await getVal('firebase_auth_domain'),
      firebaseProjectId: await getVal('firebase_project_id'),
      firebaseStorageBucket: await getVal('firebase_storage_bucket'),
      firebaseMessagingSenderId: await getVal('firebase_messaging_sender_id'),
      firebaseAppId: await getVal('firebase_app_id'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFirebaseConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'firebase');
    }
    res.json({ success: true, message: 'Firebase config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Social login config
export const getSocialLoginConfig = async (req, res) => {
  try {
    const data = {
      googleClientId: await getVal('google_client_id'),
      googleClientSecret: await getVal('google_client_secret'),
      googleStatus: await getVal('google_login_status'),
      facebookAppId: await getVal('facebook_app_id'),
      facebookAppSecret: await getVal('facebook_app_secret'),
      facebookStatus: await getVal('facebook_login_status'),
      appleClientId: await getVal('apple_client_id'),
      appleTeamId: await getVal('apple_team_id'),
      appleKeyId: await getVal('apple_key_id'),
      appleStatus: await getVal('apple_login_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSocialLoginConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'social_login');
    }
    res.json({ success: true, message: 'Social login config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// reCAPTCHA
export const getRecaptchaConfig = async (req, res) => {
  try {
    const data = {
      recaptchaSiteKey: await getVal('recaptcha_site_key'),
      recaptchaSecretKey: await getVal('recaptcha_secret_key'),
      recaptchaStatus: await getVal('recaptcha_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateRecaptchaConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'recaptcha');
    }
    res.json({ success: true, message: 'reCAPTCHA config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// OTP
export const getOTPConfig = async (req, res) => {
  try {
    const data = {
      otpGateway: await getVal('otp_gateway'),
      otpLength: await getVal('otp_length') || 6,
      otpExpiry: await getVal('otp_expiry') || 5,
      otpStatus: await getVal('otp_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOTPConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'otp');
    }
    res.json({ success: true, message: 'OTP config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Third-party APIs
export const getThirdPartyConfig = async (req, res) => {
  try {
    const data = {
      googleMapKey: await getVal('google_map_api_key'),
      googleMapStatus: await getVal('google_map_status'),
    };
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateThirdPartyConfig = async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await setVal(key, value, 'third_party');
    }
    res.json({ success: true, message: 'Third-party config updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// Maintenance mode
export const toggleMaintenanceMode = async (req, res) => {
  try {
    const current = await getVal('maintenance_mode');
    await setVal('maintenance_mode', !current, 'maintenance', '', true);
    res.json({ success: true, data: { maintenanceMode: !current } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
