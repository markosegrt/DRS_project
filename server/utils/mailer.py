import smtplib
from email.message import EmailMessage
from typing import Optional


class Mailer:
    """
    Mail sender used by the Server.

    - mode=console : prints email to stdout (dev)
    - mode=smtp    : sends real email through SMTP (Gmail/SendGrid/Mailgun...)

    Docker friendly: only ENV vars.
    """

    def __init__(
        self,
        mode: str = "console",
        mail_from: str = "no-reply@quiz.local",
        smtp_host: str = "",
        smtp_port: int = 587,
        smtp_user: str = "",
        smtp_pass: str = "",
        smtp_tls: bool = True,
        smtp_ssl: bool = False,
    ):
        self.mode = mode
        self.mail_from = mail_from
        self.smtp_host = smtp_host
        self.smtp_port = smtp_port
        self.smtp_user = smtp_user
        self.smtp_pass = smtp_pass
        self.smtp_tls = smtp_tls
        self.smtp_ssl = smtp_ssl

    def send(self, to: str, subject: str, body: str) -> None:
        if self.mode == "console":
            print("\n--- MAIL ---")
            print(f"FROM: {self.mail_from}")
            print(f"TO:   {to}")
            print(f"SUBJ: {subject}")
            print("BODY:")
            print(body)
            print("--- END MAIL ---\n")
            return

        if self.mode != "smtp":
            raise ValueError(f"Unknown MAIL_MODE: {self.mode}")

        if not self.smtp_host:
            raise RuntimeError("SMTP_HOST is missing (required when MAIL_MODE=smtp).")

        msg = EmailMessage()
        msg["From"] = self.mail_from
        msg["To"] = to
        msg["Subject"] = subject
        msg.set_content(body)

        server: Optional[smtplib.SMTP] = None
        if self.smtp_ssl:
            server = smtplib.SMTP_SSL(self.smtp_host, self.smtp_port, timeout=15)
        else:
            server = smtplib.SMTP(self.smtp_host, self.smtp_port, timeout=15)

        try:
            server.ehlo()
            if (not self.smtp_ssl) and self.smtp_tls:
                server.starttls()
                server.ehlo()

            if self.smtp_user:
                server.login(self.smtp_user, self.smtp_pass)

            server.send_message(msg)
        finally:
            try:
                server.quit()
            except Exception:
                pass
