pipeline {
    agent any

    tools {
        // Gọi công cụ NodeJS đã cấu hình trong Jenkins Global Tool Configuration
        nodejs 'NodeJS' 
    }

    environment {
        // Tên của Image và Container
        IMAGE_NAME = "hotel-kn-app"
        // Các biến môi trường Firebase (Nên cấu hình trong Jenkins Credentials -> Secret Text)
        VITE_FIREBASE_API_KEY = credentials('VITE_FIREBASE_API_KEY')
        VITE_FIREBASE_AUTH_DOMAIN = credentials('VITE_FIREBASE_AUTH_DOMAIN')
        VITE_FIREBASE_PROJECT_ID = credentials('VITE_FIREBASE_PROJECT_ID')
        VITE_FIREBASE_STORAGE_BUCKET = credentials('VITE_FIREBASE_STORAGE_BUCKET')
        VITE_FIREBASE_MESSAGING_SENDER_ID = credentials('VITE_FIREBASE_MESSAGING_SENDER_ID')
        VITE_FIREBASE_APP_ID = credentials('VITE_FIREBASE_APP_ID')
        VITE_FIREBASE_MEASUREMENT_ID = credentials('VITE_FIREBASE_MEASUREMENT_ID')
        VITE_FIREBASE_FIRESTORE_DATABASE_ID = credentials('VITE_FIREBASE_FIRESTORE_DATABASE_ID')
    }

    stages {
        stage('Dọn dẹp & Kéo code') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                // Sử dụng dấu nháy đơn ''' để tránh lỗi nội suy Groovy và bảo mật hơn
                // Bọc các biến trong dấu ngoặc kép "$VAR" để xử lý ký tự đặc biệt như (default)
                sh '''
                docker build -t "$IMAGE_NAME" \
                --build-arg VITE_FIREBASE_API_KEY="$VITE_FIREBASE_API_KEY" \
                --build-arg VITE_FIREBASE_AUTH_DOMAIN="$VITE_FIREBASE_AUTH_DOMAIN" \
                --build-arg VITE_FIREBASE_PROJECT_ID="$VITE_FIREBASE_PROJECT_ID" \
                --build-arg VITE_FIREBASE_STORAGE_BUCKET="$VITE_FIREBASE_STORAGE_BUCKET" \
                --build-arg VITE_FIREBASE_MESSAGING_SENDER_ID="$VITE_FIREBASE_MESSAGING_SENDER_ID" \
                --build-arg VITE_FIREBASE_APP_ID="$VITE_FIREBASE_APP_ID" \
                --build-arg VITE_FIREBASE_MEASUREMENT_ID="$VITE_FIREBASE_MEASUREMENT_ID" \
                --build-arg VITE_FIREBASE_FIRESTORE_DATABASE_ID="$VITE_FIREBASE_FIRESTORE_DATABASE_ID" \
                .
                '''
            }
        }

        stage('Triển khai Container') {
            steps {
                // Dừng và xóa container cũ nếu đang chạy
                sh "docker stop ${IMAGE_NAME} || true"
                sh "docker rm ${IMAGE_NAME} || true"
                // Chạy container mới trên cổng 8081 (hoặc cổng bạn thích)
                sh "docker run -d --name ${IMAGE_NAME} -p 8081:80 ${IMAGE_NAME}"
            }
        }
    }

    post {
        success {
            echo 'Chúc mừng! Ứng dụng đã lên sóng tại hotel-hn.noryx.app'
        }
        failure {
            echo 'Triển khai thất bại, vui lòng kiểm tra log!'
        }
    }
}
