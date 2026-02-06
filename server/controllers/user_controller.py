from flask import request, jsonify, g, send_file
import io

from dtos.user_dtos import UpdateProfileDTO


class UserController:
    def __init__(self, user_service):
        self.user_service = user_service

    def me(self):
        return jsonify(self.user_service.get_me(g.user_id)), 200

    def update_me(self):
        data = request.get_json(silent=True)
        dto = UpdateProfileDTO.from_json(data)
        return jsonify(self.user_service.update_me(g.user_id, dto)), 200

    def upload_my_avatar(self):
        f = request.files.get("file")
        if not f:
            return jsonify({"error": "Nije poslat fajl (field name mora biti 'file')."}), 400

        blob = f.read()
        if not blob:
            return jsonify({"error": "Prazan fajl."}), 400

        mime = f.mimetype or "application/octet-stream"
        return jsonify(self.user_service.set_my_avatar(g.user_id, blob, mime)), 200

    def delete_my_avatar(self):
        return jsonify(self.user_service.delete_my_avatar(g.user_id)), 200

    def get_avatar(self, user_id: int):
        # koristi postojeći get_me da nađe user
        data = self.user_service.get_me(user_id)

        # moraš direktno iz DB-a da uzmeš blob:
        from models.user import User
        u = User.query.get(user_id)
        if not u or not u.avatar_blob:
            return jsonify({"error": "User nema avatar."}), 404

        return send_file(
            io.BytesIO(u.avatar_blob),
            mimetype=u.avatar_mime or "application/octet-stream",
            as_attachment=False,
        )
