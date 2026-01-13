class Mailer:
    def __init__(self, mode: str = "console", mail_from: str = "no-reply@quiz.local"):
        self.mode = mode
        self.mail_from = mail_from

    def send(self, to: str, subject: str, body: str) -> None:
        if self.mode == "console":
            print("\n--- MAIL ---")
            print(f"FROM: {self.mail_from}")
            print(f"TO:   {to}")
            print(f"SUBJ: {subject}")
            print("BODY:")
            print(body)
            print("--- END MAIL ---\n")
        else:
            raise NotImplementedError("SMTP not implemented in KT1 skeleton.")
