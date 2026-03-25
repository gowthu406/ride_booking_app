exports.sendMail = async ({ to, subject, text }) => {
  return {
    accepted: [to],
    subject,
    text,
    status: 'queued'
  };
};
