
from django.contrib.auth.password_validation import validate_password
from django.utils.text import slugify
from rest_framework import serializers

from .models import User


class RegisterSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        required=False,
        allow_blank=True
    )

    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'password',
        )

    def create(self, validated_data):

        username = validated_data.pop('username', '').strip()

        if not username:
            email_prefix = validated_data['email'].split('@')[0]
            base_username = slugify(email_prefix) or 'user'
            username = base_username[:150]

            counter = 1

            while User.objects.filter(username=username).exists():
                suffix = str(counter)
                username = f"{base_username[:150-len(suffix)]}{suffix}"
                counter += 1

        user = User(
            username=username,
            email=validated_data['email'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
        )

        user.set_password(validated_data['password'])
        user.save()

        return user


class ProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')
        read_only_fields = ('id', 'username', 'email')
