from rest_framework import serializers
from django.conf import settings
from .models import User, UploadedVideo, CapturedImage,LiveImage




class CapturedImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CapturedImage
        fields = ('image', 'captured_at','id')

    def get_image(self, obj):
        return settings.MEDIA_URL + str(obj.image)




class VideoSerializer(serializers.ModelSerializer):
    captured_images = CapturedImageSerializer(many=True, read_only=True)
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = UploadedVideo
        fields = ('id', 'video', 'location', 'uploaded_at', 'captured_images', 'username','user')




class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model=User
        fields=['id','username','email','password','location']   

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)



class imgSerializer(serializers.ModelSerializer):
    class Meta:
        model=LiveImage
        fields='__all__'