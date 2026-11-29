// Testler her makinede aynı sonucu versin diye saat dilimi sabit: Türkiye (UTC+3, yaz saati yok)
module.exports = async () => {
  process.env.TZ = 'Europe/Istanbul';
};
