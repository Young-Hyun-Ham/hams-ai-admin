-- 메뉴 테이블 생성 스크립트 (MySQL)
CREATE TABLE menus (
    id VARCHAR(255) PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    description TEXT,
    parent_id VARCHAR(255),
    `order` INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    icon VARCHAR(255),
    path VARCHAR(255),
    permissions JSON,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_parent_id (parent_id),
    INDEX idx_is_active (is_active),
    INDEX idx_order (`order`),
    
    FOREIGN KEY (parent_id) REFERENCES menus(id) ON DELETE CASCADE
);

-- 샘플 데이터 삽입
INSERT INTO menus (id, label, description, parent_id, `order`, is_active, icon, path, permissions, metadata) VALUES
('knowledge', '챗봇 응답 지식 관리', 'Manages knowledge base and related data for chatbot responses to user questions', NULL, 1, TRUE, 'knowledge', NULL, '[]', '{}'),
('chunks', '지식 청크 관리', 'Systematically manages knowledge units used in chatbot responses', 'knowledge', 1, TRUE, 'chunks', NULL, '[]', '{}'),
('commercial', 'Commercial', 'Manages knowledge and information related to commercial operations', 'chunks', 1, TRUE, 'business', NULL, '[]', '{}'),
('bsa', 'Basic Slot Allocation(BSA)', 'Manages knowledge and rules related to basic slot allocation', 'commercial', 1, TRUE, 'assignment', '/knowledge/chunks/commercial/bsa', '["bsa_read", "bsa_write"]', '{"category": "operations"}'),
('vsc', 'Vessel Space Control(VSC)', 'Manages knowledge and rules related to vessel space control', 'commercial', 2, TRUE, 'ship', '/knowledge/chunks/commercial/vsc', '["vsc_read", "vsc_write"]', '{"category": "operations"}'),
('management', '환경 설정', 'System management and configuration', NULL, 2, TRUE, 'settings', NULL, '["admin"]', '{}'),
('menus', '메뉴 관리', 'Manages application menu structure', 'management', 1, TRUE, 'menu', '/management/menus', '["admin", "menu_admin"]', '{"category": "system"}'),
('programs', '프로그램 관리', 'Manages application programs and modules', 'management', 2, TRUE, 'apps', '/management/programs', '["admin", "program_admin"]', '{"category": "system"}'),
('users', '사용자 관리', 'Manages system users and their roles', 'management', 3, TRUE, 'people', '/management/users', '["admin", "user_admin"]', '{"category": "system"}');
