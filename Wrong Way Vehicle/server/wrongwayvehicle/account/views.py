from django.shortcuts import render
from rest_framework.response import Response
from .models import *
from .serializer import *
from rest_framework import status
from rest_framework.viewsets import ModelViewSet
from rest_framework.views import APIView
from django.core.mail import send_mail
import random
from rest_framework import authentication,permissions
import cv2 
import numpy as np
import os
from rest_framework.parsers import MultiPartParser, FormParser
from django.core.files.base import ContentFile
from django.core.files import File 
from rest_framework.generics import ListAPIView

from datetime import datetime
from django.conf import settings  # Import settings for MEDIA_ROOT



def emailsend(email,otp):
    try:
                
                data=OtpModel.objects.filter(email=email)
                if data:
                     data.delete()
                OtpModel.objects.create(otp=otp,email=email)
                send_mail(
                    subject="Otp Verification",
                    message=f"your one time password is {otp} Don't share with anyone",
                    from_email="softemailsoftemail@gmail.com",
                    recipient_list=[email],
                    fail_silently=True  
                )
    except Exception as e:
                print(f"Email sending failed: {e}")



class UserView(ModelViewSet):
    permission_classes=[permissions.IsAdminUser]
    authentication_classes=[authentication.TokenAuthentication]
    serializer_class=UserSerializer
    queryset=User.objects.all()

    def list(self, request, *args, **kwargs):
         data=self.get_queryset().filter(is_superuser=False)
         return Response(data.values())

class ResetPassword(APIView):
    def put(self, request):
        email = request.data.get("email")
        otp_value = request.data.get("otp")
        new_password = request.data.get("new_password")

        if not email or not otp_value or not new_password:
            return Response({"error": "Email, OTP, and new password are required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            otp_record = OtpModel.objects.get(email=email)
            if str(otp_record.otp) != str(otp_value):
                return Response({"error": "Invalid OTP"}, status=status.HTTP_400_BAD_REQUEST)

            user = User.objects.get(email=email)
            user.set_password(new_password)  
            user.save()
            otp_record.delete()

            return Response({"message": "Password reset successful"}, status=status.HTTP_200_OK)
        except OtpModel.DoesNotExist:
            return Response({"error": "OTP not found"}, status=status.HTTP_400_BAD_REQUEST)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        

class Emailsending(APIView):
     def post(self,request):
        random_number = random.randint(1000, 9999) 
        email=request.data.get('email')
        if email:
           emailsend(email,random_number)
           return Response(data='email send')
        else:
             return Response(status=status.HTTP_400_BAD_REQUEST)
        
class UserLoginCheck(APIView):
     def post(self,request):
            uname=request.data.get('username')
            if uname:
               check=User.objects.get(username=uname)
               if check.is_superuser:
                    return Response(data=True)
               elif check.authority:
                    return Response(data=False)
               else:
                 return Response(data='no user found',status=status.HTTP_400_BAD_REQUEST)
            else:
                 return Response(data='no user found',status=status.HTTP_400_BAD_REQUEST)
            


def get_output_layers(net):
    layer_names = net.getLayerNames()
    output_layers = [layer_names[i - 1] for i in net.getUnconnectedOutLayers()]
    return output_layers

def draw_prediction(img, class_id, confidence, x, y, x_plus_w, y_plus_h, classes, COLORS):
    label = str(classes[class_id])
    color = COLORS[class_id]
    cv2.rectangle(img, (x, y), (x_plus_w, y_plus_h), color, 2)
    cv2.putText(img, label, (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)

def detect_wrongway(video_path, video_instance):
    print(f"Starting detection on: {video_path if video_path else 'Live Camera'}")
    output_dir = "media"
    os.makedirs(output_dir, exist_ok=True)
    
    
    for f in os.listdir(output_dir):
        if f.endswith(".jpg"):
            os.remove(os.path.join(output_dir, f))
    
    
    if video_path == 0:
        cam = cv2.VideoCapture(0)
    else:
        cam = cv2.VideoCapture(video_path)
    
    if not cam.isOpened():
        print("Error: Could not open video source")
        return []
    
    
    try:
        with open('yolov3.txt', 'r') as f:
            classes = [line.strip() for line in f.readlines()]
        net = cv2.dnn.readNet('yolov3.weights', 'yolov3.cfg')
    except Exception as e:
        print(f"Error loading YOLO model: {e}")
        return []
    
    COLORS = np.random.uniform(0, 255, size=(len(classes) + 30, 3))
    
    
    points1 = np.array([(0, 0), (0, 430), (800, 530), (1000, 100)], np.int32).reshape((-1, 1, 2))
    points2 = np.array([(0, 0), (0,0), (0,0), (0,0 )], np.int32).reshape((-1, 1, 2))
    
    
    path_zone = np.array([(0, 0), (0, 430), (800, 530), (1000, 100)], np.int32).reshape((-1, 1, 2))
    
    # Define expected flow direction - vectors pointing in the ALLOWED direction
    EXPECTED_FLOW_1 = np.array([-1, 0])  # Left direction in zone 1
    EXPECTED_FLOW_2 = np.array([-1, 0])  # Left direction in zone 2
    
    
    location = video_instance.location if video_instance else "unknown"
    
    existing_files = [f for f in os.listdir(output_dir) if f.startswith(location)]
    valid_numbers = [int(f.split("_")[-1].split(".")[0]) for f in existing_files if f.split("_")[-1].split(".")[0].isdigit()]
    last_number = max(valid_numbers) if valid_numbers else 0
    
    si_no = last_number
    saved_images = []
    
    
    object_tracks = {}
    max_track_length = 20
    
    
    def calculate_distance(pos1, pos2):
        return np.sqrt((pos1[0] - pos2[0])**2 + (pos1[1] - pos2[1])**2)
    
    class KalmanTracker:
        def __init__(self, initial_pos):
            self.kalman = cv2.KalmanFilter(4, 2)  # 4 state variables, 2 measurement variables
            self.kalman.measurementMatrix = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], np.float32)
            self.kalman.transitionMatrix = np.array([
                [1, 0, 1, 0],
                [0, 1, 0, 1],
                [0, 0, 1, 0],
                [0, 0, 0, 1]
            ], np.float32)
            self.kalman.processNoiseCov = np.array([
                [1, 0, 0, 0],
                [0, 1, 0, 0],
                [0, 0, 1, 0],
                [0, 0, 0, 1]
            ], np.float32) * 0.03
            self.kalman.statePre = np.array([[initial_pos[0]], [initial_pos[1]], [0], [0]], np.float32)
            self.kalman.statePost = np.array([[initial_pos[0]], [initial_pos[1]], [0], [0]], np.float32)
            self.prediction = initial_pos
            self.last_measurement = initial_pos
            self.last_prediction = initial_pos
        
        def update(self, measurement):
            measurement = np.array([[measurement[0]], [measurement[1]]], np.float32)
            self.last_measurement = (int(measurement[0][0]), int(measurement[1][0]))
            prediction = self.kalman.predict()
            self.last_prediction = (int(prediction[0][0]), int(prediction[1][0]))
            self.kalman.correct(measurement)
            corrected_state = self.kalman.statePost
            self.prediction = (int(corrected_state[0][0]), int(corrected_state[1][0]))
            return self.prediction, (corrected_state[2][0], corrected_state[3][0])  # Return position and velocity
    
    def point_in_polygon(point, polygon):
        x, y = point
        polygon = polygon.reshape(-1, 2)
        n = len(polygon)
        inside = False
        
        p1x, p1y = polygon[0]
        for i in range(n + 1):
            p2x, p2y = polygon[i % n]
            if y > min(p1y, p2y):
                if y <= max(p1y, p2y):
                    if x <= max(p1x, p2x):
                        if p1y != p2y:
                            xinters = (y - p1y) * (p2x - p1x) / (p2y - p1y) + p1x
                        if p1x == p2x or x <= xinters:
                            inside = not inside
            p1x, p1y = p2x, p2y
        
        return inside

    
    def get_direction(pos_history, min_movement=10):
        if len(pos_history) < 5:  
            return "Calculating"
        
        start_pos = pos_history[-min(len(pos_history), 10)]
        end_pos = pos_history[-1]
        dx = end_pos[0] - start_pos[0]
        dy = end_pos[1] - start_pos[1]
        magnitude = np.sqrt(dx**2 + dy**2)
        
        if magnitude < min_movement:
            return "Stationary"
        
        if magnitude > 0:
            dx = dx / magnitude
            dy = dy / magnitude
            
            if abs(dx) > abs(dy) * 2:  
                return "East" if dx > 0 else "West"
            elif abs(dy) > abs(dx) * 2:  
                return "South" if dy > 0 else "North"
            else:  
                angle = np.degrees(np.arctan2(dy, dx))
                if -30 <= angle < 30:
                    return "East"
                elif 30 <= angle < 60:
                    return "Southeast"
                elif 60 <= angle < 120:
                    return "South"
                elif 120 <= angle < 150:
                    return "Southwest"
                elif 150 <= angle <= 180 or -180 <= angle < -150:
                    return "West"
                elif -150 <= angle < -120:
                    return "Northwest"
                elif -120 <= angle < -60:
                    return "North"
                elif -60 <= angle < -30:
                    return "Northeast"
        
        return "Unknown"
    
    def is_wrong_direction(positions, zone_num):
        if len(positions) < 5:  
            return False
        
        start_pos = positions[-min(len(positions), 10)]
        end_pos = positions[-1]
        dx = end_pos[0] - start_pos[0]
        dy = end_pos[1] - start_pos[1]
        magnitude = np.sqrt(dx**2 + dy**2)
        
        if magnitude < 15:  
            return False
        
        if magnitude > 0:
            movement_vector = np.array([dx/magnitude, dy/magnitude])
        else:
            return False
        
        
        expected_flow = EXPECTED_FLOW_1 if zone_num == 1 else EXPECTED_FLOW_2
        
        
        dot_product = np.dot(movement_vector, expected_flow)
        
        
        return dot_product < -0.5  
    
    def is_off_path(position):
        
        return not point_in_polygon(position, path_zone)
    
    def track_objects(current_detections, existing_tracks, bounding_boxes=None, max_distance=80.0):
        if not existing_tracks:
            new_tracks = {}
            for i, (obj_id, centroid) in enumerate(current_detections):
                bbox = bounding_boxes.get(obj_id, None) if bounding_boxes else None
                new_tracks[i] = {
                    "positions": [centroid],
                    "bbox": bbox,  
                    "label": obj_id.split('_')[0],
                    "kalman": KalmanTracker(centroid),
                    "direction": "Calculating",
                    "zone": 0,  
                    "wrong_way": False,
                    "off_path": False,  
                    "logged_wrong_way": False,  
                    "logged_off_path": False    
                }
            return new_tracks
        
        
        new_tracks = {}
        used_detections = set()
        
        
        for track_id, track_info in existing_tracks.items():
            if not track_info["positions"]:  # Skip empty tracks
                continue
            
            last_pos = track_info["positions"][-1]
            best_match = None
            best_distance = max_distance
            
            
            for obj_id, centroid in current_detections:
                detection_key = f"{obj_id}_{centroid[0]}_{centroid[1]}"
                if detection_key in used_detections:
                    continue
                
                dist = calculate_distance(last_pos, centroid)
                if dist < best_distance:
                    best_distance = dist
                    best_match = (obj_id, centroid)
            
            
            if best_match:
                obj_id, centroid = best_match
                detection_key = f"{obj_id}_{centroid[0]}_{centroid[1]}"
                used_detections.add(detection_key)
                
                
                kalman_pos, velocity = track_info["kalman"].update(centroid)
                
                
                new_positions = track_info["positions"] + [kalman_pos]
                if len(new_positions) > max_track_length:
                    new_positions = new_positions[-max_track_length:]
                
                
                new_bbox = bounding_boxes.get(obj_id, None) if bounding_boxes else None
                if new_bbox is not None:
                    bbox = new_bbox
                else:
                    bbox = track_info.get("bbox", None)
                
                
                if len(track_info["positions"]) % 3 == 0:
                    direction = get_direction(new_positions, min_movement=15)
                else:
                    direction = track_info["direction"]
                
                
                in_zone1 = point_in_polygon(kalman_pos, points1)
                in_zone2 = point_in_polygon(kalman_pos, points2)
                
                zone = 0
                if in_zone1:
                    zone = 1
                elif in_zone2:
                    zone = 2
                
                
                wrong_way = False
                if zone > 0:
                    wrong_way = is_wrong_direction(new_positions, zone)
                
                
                off_path = is_off_path(kalman_pos)
                
                new_tracks[track_id] = {
                    "positions": new_positions,
                    "bbox": bbox,
                    "label": track_info["label"],
                    "kalman": track_info["kalman"],
                    "direction": direction,
                    "velocity": velocity,
                    "zone": zone,
                    "wrong_way": wrong_way,
                    "off_path": off_path,
                    "logged_wrong_way": track_info.get("logged_wrong_way", False),  
                    "logged_off_path": track_info.get("logged_off_path", False)     
                }
            else:
                
                if len(track_info["positions"]) > 5:
                    new_tracks[track_id] = track_info
        
        
        next_id = max(existing_tracks.keys()) + 1 if existing_tracks else 0
        
        for obj_id, centroid in current_detections:
            detection_key = f"{obj_id}_{centroid[0]}_{centroid[1]}"
            if detection_key not in used_detections:
                label = obj_id.split('_')[0]
                bbox = bounding_boxes.get(obj_id, None) if bounding_boxes else None
                new_tracks[next_id] = {
                    "positions": [centroid],
                    "bbox": bbox,
                    "label": label,
                    "kalman": KalmanTracker(centroid),
                    "direction": "Calculating",
                    "velocity": (0, 0),
                    "zone": 0,
                    "wrong_way": False,
                    "off_path": False,
                    "logged_wrong_way": False,
                    "logged_off_path": False
                }
                next_id += 1
        
        return new_tracks
    
    
    def get_output_layers(net):
        layer_names = net.getLayerNames()
        output_layers = [layer_names[i - 1] for i in net.getUnconnectedOutLayers()]
        return output_layers
    
    
    def draw_prediction(img, class_id, confidence, x, y, x_plus_w, y_plus_h, classes, COLORS):
        label = str(classes[class_id])
        color = COLORS[class_id]
        cv2.rectangle(img, (x, y), (x_plus_w, y_plus_h), color, 2)
        cv2.putText(img, label, (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
        
    def save_violation_image(image, bbox, violation_type):
        nonlocal si_no
        
        if bbox:
            x, y, w, h = bbox
            
            
            cv2.putText(image, f'{violation_type} Detected', (10, 30), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 255), 2)
            
            
            roi = image[y:y+h, x:x+w]
            
            si_no += 1
            img_name = f"{location}_{violation_type.replace(' ', '_')}_{si_no}.jpg"
            img_path = os.path.join(output_dir, img_name)
            
            
            cv2.imwrite(img_path, roi)
            
            if os.path.exists(img_path):
                print(f" Image saved: {img_path}")
                
                
                with open(img_path, "rb") as img_file:
                    django_file = File(img_file)
                    postimg(django_file)
                
                with open(img_path, "rb") as img_file:
                    captured_img = CapturedImage(video=video_instance if isinstance(video_instance, UploadedVideo) else None)
                    captured_img.image.save(img_name, ContentFile(img_file.read()))
                    captured_img.save()
                
                saved_images.append(img_path)
                return True
            else:
                print(" ERROR: Image not saved!")
                return False
        return False
    
    
    while True:
        ret, image = cam.read()
        if not ret:
            break
        
        
        image = cv2.convertScaleAbs(image, alpha=1.2, beta=50)
        
        Height, Width = image.shape[:2]
        scale = 0.00392
        
        
        blob = cv2.dnn.blobFromImage(image, scale, (416, 416), (0, 0, 0), True, crop=False)
        net.setInput(blob)
        outs = net.forward(get_output_layers(net))
        
        
        class_ids, confidences, boxes = [], [], []
        conf_threshold, nms_threshold = 0.5, 0.4
        
        for out in outs:
            for detection in out:
                scores = detection[5:]
                class_id = np.argmax(scores)
                confidence = scores[class_id]
                
                if confidence > 0.7:
                    center_x = int(detection[0] * Width)
                    center_y = int(detection[1] * Height)
                    w = int(detection[2] * Width)
                    h = int(detection[3] * Height)
                    x = center_x - w // 2
                    y = center_y - h // 2
                    
                    class_ids.append(class_id)
                    confidences.append(float(confidence))
                    boxes.append([x, y, w, h])
        
        
        indices = cv2.dnn.NMSBoxes(boxes, confidences, conf_threshold, nms_threshold)
        
        current_detections = []
        bounding_boxes = {}  
        
        if len(indices) > 0:
            for i in indices.flatten():
                x, y, w, h = map(int, boxes[i])
                class_id = class_ids[i]
                label = str(classes[class_id])
                
                
                draw_prediction(image, class_id, confidences[i], x, y, x + w, y + h, classes, COLORS)
                
                centroid_x = x + w // 2
                centroid_y = y + h // 2
                
                
                obj_id = f"{label}_{len(current_detections)}"
                current_detections.append((obj_id, (centroid_x, centroid_y)))
                bounding_boxes[obj_id] = (x, y, w, h)
        
        
        object_tracks = track_objects(current_detections, object_tracks, bounding_boxes)
        
        
        for track_id, track_info in object_tracks.items():
            positions = track_info["positions"]
            bbox = track_info.get("bbox", None)
            zone = track_info["zone"]
            wrong_way = track_info["wrong_way"]
            off_path = track_info["off_path"]
            
            if len(positions) < 2:
                continue
            
            
            for i in range(1, len(positions)):
                line_color = (0, 165, 255)  # Default orange
                
                if wrong_way and i > len(positions) // 2:
                    line_color = (0, 0, 255)  
                elif off_path and i > len(positions) // 2:
                    line_color = (0, 69, 255)  
                    
                cv2.line(image, positions[i-1], positions[i], line_color, 2)
            
            
            if wrong_way and not track_info["logged_wrong_way"] and zone > 0:
                if save_violation_image(image, bbox, "Wrong Way"):
                    
                    object_tracks[track_id]["logged_wrong_way"] = True
            
            
            if off_path and not track_info["logged_off_path"] and len(positions) > 10: 
                if save_violation_image(image, bbox, "Off Path"):
                    
                    object_tracks[track_id]["logged_off_path"] = True
            
            
            last_pos = positions[-1]
            if track_info["direction"] not in ["Calculating", "Stationary"]:
                velocity = track_info.get("velocity", (0, 0))
                vel_magnitude = np.sqrt(velocity[0]**2 + velocity[1]**2)
                
                if vel_magnitude > 0.5:  
                    arrow_length = 30
                    arrow_dx = int(velocity[0] / vel_magnitude * arrow_length)
                    arrow_dy = int(velocity[1] / vel_magnitude * arrow_length)
                    arrow_end = (last_pos[0] + arrow_dx, last_pos[1] + arrow_dy)
                    
                    arrow_color = (0, 255, 0)  
                    if wrong_way:
                        arrow_color = (0, 0, 255)  
                    elif off_path:
                        arrow_color = (0, 69, 255)  
                    
                    cv2.arrowedLine(image, last_pos, arrow_end, arrow_color, 3, tipLength=0.3)
            
            
            if len(positions) > 5:  
                status = ""
                if wrong_way:
                    status += " [WRONG WAY]"
                if off_path:
                    status += " [OFF PATH]"
                
                label_text = f"{track_info['label']} ({track_info['direction']}){status}"
                label_pos = (last_pos[0] + 10, last_pos[1] + 10)
                
                
                text_color = (255, 255, 255)  
                if wrong_way or off_path:
                    text_color = (0, 0, 255)  
                
                cv2.putText(image, label_text, label_pos, cv2.FONT_HERSHEY_SIMPLEX, 0.5, text_color, 1)
        
        
        cv2.polylines(image, [points1], isClosed=True, color=(0, 255, 255), thickness=3)
        cv2.polylines(image, [points2], isClosed=True, color=(0, 255, 255), thickness=3)
        cv2.polylines(image, [path_zone], isClosed=True, color=(255, 0, 255), thickness=3)  
        
        
        zone1_center = (int(np.mean([p[0][0] for p in points1])), int(np.mean([p[0][1] for p in points1])))
        zone2_center = (int(np.mean([p[0][0] for p in points2])), int(np.mean([p[0][1] for p in points2])))
        
        
        arrow_length = 50
        cv2.arrowedLine(image, 
                       (zone1_center[0], zone1_center[1]), 
                       (zone1_center[0] + int(EXPECTED_FLOW_1[0] * arrow_length), 
                        zone1_center[1] + int(EXPECTED_FLOW_1[1] * arrow_length)), 
                       (0, 255, 0), 2, tipLength=0.3)
        
        cv2.arrowedLine(image, 
                       (zone2_center[0], zone2_center[1]), 
                       (zone2_center[0] + int(EXPECTED_FLOW_2[0] * arrow_length), 
                        zone2_center[1] + int(EXPECTED_FLOW_2[1] * arrow_length)), 
                       (0, 255, 0), 2, tipLength=0.3)
        
        
        cv2.putText(image, "Status: Monitoring for violations", (10, Height - 20), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1)
        
        
        cv2.imshow('Wrong-Way Detection', image)
        cv2.imshow('Off-Path Detection', image)
        cv2.imwrite(output_dir + '/live.jpg', image)
        
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break
    
    
    cam.release()
    cv2.destroyAllWindows()
    
    return saved_images



class VideoUploadView(APIView):
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [permissions.IsAuthenticated]
    authentication_classes = [authentication.TokenAuthentication]

    class DummyVideoInstance:
        def __init__(self, location):
            self.location = location

    def post(self, request, *args, **kwargs):
        video = request.FILES.get("video") 
        location = request.data.get("location")  

        print(f"Received video: {video}, location: {location}")

        if video is None and request.data.get("video") == "0": 
            print("live") 
            video_path = 0
            
            saved_images = detect_wrongway(video_path, self.DummyVideoInstance(location))
            return Response({"message": "Live detection started", "location": location}, status=200)

        
        if not request.user.is_authenticated:
            return Response({"error": "User authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

        
        data = {"location": location, "user": request.user.id}

        if video:
            data["video"] = video 

        file_serializer = VideoSerializer(data=data, context={"request": request})

        if file_serializer.is_valid():
            video_instance = file_serializer.save(user=request.user)
            video_path = video_instance.video.path
            
            saved_images = detect_wrongway(video_path, video_instance)
            images_urls = [img.image.url for img in video_instance.captured_images.all()]

            return Response({ "message": "Upload successful", "video_id": video_instance.id,  "video_url": video_instance.video.url, "captured_images": images_urls, }, status=201)

        return Response(file_serializer.errors, status=400)



class Imglive(APIView):
    def get(self, request):
        image_path = os.path.join(settings.MEDIA_ROOT, "live.jpg")

        if not os.path.exists(image_path):
            raise Http404("Live image not found") 

        return FileResponse(open(image_path, 'rb'), content_type='image/jpeg')


def postimg(img):
    LiveImage.objects.create(image=img)



class LastCapturedImagesView(ListAPIView):
    serializer_class = CapturedImageSerializer

    def get_queryset(self):
        video_id = self.kwargs.get('video_id')

        return CapturedImage.objects.filter(video_id=video_id).order_by('-captured_at')[:15]



class AuthorityVideosView(APIView):
    def get(self, request, id, *args, **kwargs):
        videos = UploadedVideo.objects.filter(user_id=id).order_by('-uploaded_at')
        serializer = VideoSerializer(videos, many=True)
        return Response(serializer.data)


class MyVideosView(ListAPIView):
    serializer_class = VideoSerializer
    permission_classes=[permissions.IsAuthenticated]
    authentication_classes=[authentication.TokenAuthentication]


    def get_queryset(self):
        return UploadedVideo.objects.filter(user=self.request.user).order_by('-uploaded_at')


class MyCapturedImagesView(ListAPIView):
    serializer_class = CapturedImageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CapturedImage.objects.filter(video__user=self.request.user).order_by('-captured_at')
