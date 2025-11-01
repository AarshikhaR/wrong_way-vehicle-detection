"""
URL configuration for wrongwayvehicle project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from account.views import *
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
router=DefaultRouter()
router.register('user',UserView,basename='user')
from django.conf import settings
from django.conf.urls.static import static
urlpatterns = [
    path('admin/', admin.site.urls),
    path('email/otp',Emailsending.as_view(),name='otp'),
    path('reset-password',ResetPassword.as_view(),name='reset-password'),
    path('token',obtain_auth_token,name='token'),
    path('login/check',UserLoginCheck.as_view(),name='logincheck'),
    path('upload/', VideoUploadView.as_view(), name='video-upload'),
    path('images', Imglive.as_view(), name='serve_image'),
    path('videos/<int:id>/', AuthorityVideosView.as_view(), name='authority-videos'),
    path('captured-images/<int:video_id>/', LastCapturedImagesView.as_view(), name='captured-images'),
    path('my-videos/', MyVideosView.as_view(), name='my-videos'), 
    path('my-captured-images/', MyCapturedImagesView.as_view(), name='my-captured-images'),
]+router.urls

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])