from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.
class User(AbstractUser):
    location=models.CharField(max_length=200,null=True)
    authority=models.BooleanField(default=True)

class OtpModel(models.Model):
    otp=models.PositiveIntegerField()
    user=models.OneToOneField(User,on_delete=models.CASCADE,null=True)
    email = models.EmailField(null=True)


class UploadedVideo(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='videos') 
    video = models.FileField(upload_to='videos/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    location = models.CharField(max_length=255, null=True)


class CapturedImage(models.Model):
    video = models.ForeignKey(UploadedVideo, on_delete=models.CASCADE, related_name='captured_images',null=True,blank=True)
    image = models.ImageField(upload_to='processed/')
    captured_at = models.DateTimeField(auto_now_add=True)

    

class LiveImage(models.Model):
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True)
    image=models.ImageField(upload_to='media')

