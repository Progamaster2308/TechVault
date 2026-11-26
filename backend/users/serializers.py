from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer de usuarios para administradores.

    CORRECCIÓN DE SEGURIDAD 1: `password` es write_only=True, por lo que el hash
    nunca aparece en ninguna respuesta (listado, detalle, /auth/me/).
    """

    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=6,
        style={"input_type": "password"},
        help_text="Solo escritura. Obligatoria al crear; opcional al actualizar.",
    )

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "telefono", "matricula", "is_active", "is_staff", "date_joined", "password",
        ]
        read_only_fields = ["id", "date_joined"]

    def validate_email(self, value):
        value = value.strip().lower()
        qs = User.objects.filter(email__iexact=value)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Ya existe un usuario con ese email.")
        return value

    def validate(self, attrs):
        if self.instance is None and not attrs.get("password"):
            raise serializers.ValidationError({"password": "Este campo es obligatorio al crear un usuario."})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)  # se guarda cifrada (PBKDF2), nunca en texto plano
        user.save()
        return user

    def update(self, instance, validated_data):
        # CORRECCIÓN DE SEGURIDAD 2: si no llega "password", NO se toca la
        # contraseña del usuario objetivo (jamás se copia la del admin autenticado).
        password = validated_data.pop("password", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class MeSerializer(serializers.ModelSerializer):
    """Datos personales del usuario autenticado (sin contraseña)."""

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "telefono", "matricula", "is_active", "is_staff", "date_joined", "last_login",
        ]
        read_only_fields = fields


class RegisterSerializer(serializers.ModelSerializer):
    """Registro público de clientes desde el Frontend de React."""

    password = serializers.CharField(write_only=True, style={"input_type": "password"})
    password2 = serializers.CharField(write_only=True, style={"input_type": "password"}, label="Confirmar contraseña")

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "telefono", "matricula", "password", "password2", "date_joined",
        ]
        read_only_fields = ["id", "date_joined"]
        extra_kwargs = {"email": {"required": True}}

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con ese email.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs.pop("password2"):
            raise serializers.ValidationError({"password2": "Las contraseñas no coinciden."})
        candidate = User(username=attrs.get("username"), email=attrs.get("email"))
        validate_password(attrs["password"], user=candidate)
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data, is_staff=False, is_superuser=False)
        user.set_password(password)
        user.save()
        return user


class EmailOrUsernameTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Login JWT que acepta {"username": "...", "password": "..."} o
    {"email": "...", "password": "..."} (también un email dentro de "username").
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields[self.username_field].required = False
        self.fields["email"] = serializers.CharField(required=False, write_only=True)

    def validate(self, attrs):
        login = (attrs.get(self.username_field) or attrs.get("email") or "").strip()
        if not login:
            raise serializers.ValidationError({"username": "Proporciona tu username o email."})
        if "@" in login:
            user = User.objects.filter(email__iexact=login).first()
            if user:
                login = user.get_username()
        attrs[self.username_field] = login
        attrs.pop("email", None)
        return super().validate(attrs)

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["username"] = user.username
        token["email"] = user.email
        token["is_staff"] = user.is_staff
        return token
