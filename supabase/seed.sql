-- Insert sample data for development
INSERT INTO users (id, email, role) VALUES
    ('550e8400-e29b-41d4-a716-446655440000', 'creator@example.com', 'creator'),
    ('550e8400-e29b-41d4-a716-446655440001', 'subscriber@example.com', 'subscriber'),
    ('550e8400-e29b-41d4-a716-446655440002', 'another@example.com', 'subscriber')
ON CONFLICT (email) DO NOTHING;

INSERT INTO creator_profiles (id, user_id, display_name, bio, slug, avatar_url, banner_url) VALUES
    ('650e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'Juan Pérez', 'Creador de contenido sobre tecnología y programación', 'juan-perez', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&h=400&fit=crop'),
    ('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'María García', 'Coach de vida y bienestar personal', 'maria-garcia', 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=400&fit=crop')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO posts (creator_id, title, content_url, type, description, is_premium) VALUES
    ('650e8400-e29b-41d4-a716-446655440000', 'Introducción a React', 'https://example.com/videos/intro-react.mp4', 'video', 'Aprende los conceptos básicos de React', false),
    ('650e8400-e29b-41d4-a716-446655440000', 'Guía Avanzada de TypeScript', 'https://example.com/pdfs/typescript-guide.pdf', 'pdf', 'Guía completa de TypeScript para desarrolladores', true),
    ('650e8400-e29b-41d4-a716-446655440001', 'Meditación Matutina', 'https://example.com/videos/meditation.mp4', 'video', 'Sesión de meditación de 10 minutos', false),
    ('650e8400-e29b-41d4-a716-446655440001', 'Plan de Ejercicios', 'https://example.com/pdfs/exercise-plan.pdf', 'pdf', 'Plan de ejercicios personalizado', true)
ON CONFLICT DO NOTHING;

INSERT INTO analytics (creator_id, views, subscribers_count, revenue) VALUES
    ('650e8400-e29b-41d4-a716-446655440000', 1250, 45, 450.00),
    ('650e8400-e29b-41d4-a716-446655440001', 890, 32, 320.00)
ON CONFLICT (creator_id) DO NOTHING;