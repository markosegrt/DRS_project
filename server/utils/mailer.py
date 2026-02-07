import smtplib
from email.message import EmailMessage
from typing import Optional, List, Dict, Any


class Mailer:
    """
    Backward-compatible mailer.

    Supports:
      - send(to=..., subject=..., body=...)
      - send(to_email=..., subject=..., body=...)
      - send(..., attachments=[{filename,data,maintype,subtype}, ...])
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
        self.mode = (mode or "console").lower()
        self.mail_from = mail_from
        self.smtp_host = smtp_host
        self.smtp_port = int(smtp_port or 587)
        self.smtp_user = smtp_user
        self.smtp_pass = smtp_pass
        self.smtp_tls = bool(smtp_tls)
        self.smtp_ssl = bool(smtp_ssl)

    def send(
        self,
        subject: str,
        body: str,
        to: Optional[str] = None,
        to_email: Optional[str] = None,
        attachments: Optional[List[Dict[str, Any]]] = None,
    ) -> None:
        recipient = to_email or to
        if not recipient:
            raise ValueError("Missing recipient email (use to= or to_email=).")

        msg = EmailMessage()
        msg["From"] = self.mail_from
        msg["To"] = recipient
        msg["Subject"] = subject
        msg.set_content(body or "")

        for att in (attachments or []):
            filename = att.get("filename", "attachment.bin")
            data = att.get("data", b"")
            maintype = att.get("maintype", "application")
            subtype = att.get("subtype", "octet-stream")

            if not isinstance(data, (bytes, bytearray)):
                raise ValueError("Attachment data must be bytes.")
            msg.add_attachment(bytes(data), maintype=maintype, subtype=subtype, filename=filename)

        # DEV: print to console
        if self.mode == "console":
            print("\n--- MAIL (console) ---")
            print("FROM:", self.mail_from)
            print("TO:", recipient)
            print("SUBJECT:", subject)
            print("BODY:\n", body)
            if attachments:
                print("ATTACHMENTS:", [a.get("filename") for a in attachments])
            print("--- END MAIL ---\n")
            return

        # SMTP
        if self.mode != "smtp":
            raise ValueError(f"Unknown MAIL_MODE: {self.mode}")

        if not self.smtp_host:
            raise RuntimeError("SMTP_HOST is missing (required when MAIL_MODE=smtp).")

        server = None
        try:
            if self.smtp_ssl:
                server = smtplib.SMTP_SSL(self.smtp_host, self.smtp_port, timeout=20)
            else:
                server = smtplib.SMTP(self.smtp_host, self.smtp_port, timeout=20)

            server.ehlo()
            if (not self.smtp_ssl) and self.smtp_tls:
                server.starttls()
                server.ehlo()

            if self.smtp_user:
                server.login(self.smtp_user, self.smtp_pass)

            server.send_message(msg)
        finally:
            try:
                if server:
                    server.quit()
            except Exception:
                pass
