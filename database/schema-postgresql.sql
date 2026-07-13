-- 메뉴 테이블 생성 스크립트 (PostgreSQL)
CREATE TABLE menus (
    id VARCHAR(255) PRIMARY KEY,
    label VARCHAR(255) NOT NULL,
    description TEXT,
    parent_id VARCHAR(255),
    "order" INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    icon VARCHAR(255),
    path VARCHAR(255),
    permissions JSONB,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스 생성
CREATE INDEX idx_menus_parent_id ON menus(parent_id);
CREATE INDEX idx_menus_is_active ON menus(is_active);
CREATE INDEX idx_menus_order ON menus("order");

-- 외래키 제약조건
ALTER TABLE menus ADD CONSTRAINT fk_menus_parent_id 
    FOREIGN KEY (parent_id) REFERENCES menus(id) ON DELETE CASCADE;

-- 업데이트 트리거 (updated_at 자동 갱신)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_menus_updated_at BEFORE UPDATE
    ON menus FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 샘플 데이터 삽입
INSERT INTO menus (id, label, description, parent_id, "order", is_active, icon, path, permissions, metadata) VALUES
('knowledge', '챗봇 응답 지식 관리', 'Manages knowledge base and related data for chatbot responses to user questions', NULL, 1, TRUE, 'knowledge', NULL, '[]'::jsonb, '{}'::jsonb),
('chunks', '지식 청크 관리', 'Systematically manages knowledge units used in chatbot responses', 'knowledge', 1, TRUE, 'chunks', NULL, '[]'::jsonb, '{}'::jsonb),
('commercial', 'Commercial', 'Manages knowledge and information related to commercial operations', 'chunks', 1, TRUE, 'business', NULL, '[]'::jsonb, '{}'::jsonb),
('bsa', 'Basic Slot Allocation(BSA)', 'Manages knowledge and rules related to basic slot allocation', 'commercial', 1, TRUE, 'assignment', '/knowledge/chunks/commercial/bsa', '["bsa_read", "bsa_write"]'::jsonb, '{"category": "operations"}'::jsonb),
('vsc', 'Vessel Space Control(VSC)', 'Manages knowledge and rules related to vessel space control', 'commercial', 2, TRUE, 'ship', '/knowledge/chunks/commercial/vsc', '["vsc_read", "vsc_write"]'::jsonb, '{"category": "operations"}'::jsonb),
('management', '환경 설정', 'System management and configuration', NULL, 2, TRUE, 'settings', NULL, '["admin"]'::jsonb, '{}'::jsonb),
('menus', '메뉴 관리', 'Manages application menu structure', 'management', 1, TRUE, 'menu', '/management/menus', '["admin", "menu_admin"]'::jsonb, '{"category": "system"}'::jsonb),
('programs', '프로그램 관리', 'Manages application programs and modules', 'management', 2, TRUE, 'apps', '/management/programs', '["admin", "program_admin"]'::jsonb, '{"category": "system"}'::jsonb),
('users', '사용자 관리', 'Manages system users and their roles', 'management', 3, TRUE, 'people', '/management/users', '["admin", "user_admin"]'::jsonb, '{"category": "system"}'::jsonb);
