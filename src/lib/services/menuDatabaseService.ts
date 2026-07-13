// 데이터베이스 메뉴 서비스
// 실제 구현에서는 Prisma, TypeORM, 또는 직접 DB 연결을 사용

import type { NavigationConfig } from '@/lib/navigation/types';

// 실제 데이터베이스 연결 예시 (환경에 맞게 수정 필요)
// import { PrismaClient } from '@prisma/client';
// import mysql from 'mysql2/promise';
// import { Pool } from 'pg';

// 데이터베이스 연결 설정 (예시)
// const prisma = new PrismaClient();
// 또는
// const dbConfig = {
//   host: process.env.DB_HOST || 'localhost',
//   user: process.env.DB_USER || 'root',
//   password: process.env.DB_PASSWORD || '',
//   database: process.env.DB_NAME || 'admin_console',
//   port: parseInt(process.env.DB_PORT || '3306'),
// };

export class MenuDatabaseService {
  // 메뉴 목록 조회
  async getMenus(): Promise<NavigationConfig[]> {
    try {
      // 실제 DB 쿼리 예시:

      // === Prisma 사용 예시 ===
      // const menus = await prisma.menu.findMany({
      //   where: { isActive: true },
      //   orderBy: [
      //     { parentId: 'asc' },
      //     { order: 'asc' }
      //   ]
      // });
      // return menus.map(menu => ({
      //   id: menu.id,
      //   label: menu.label,
      //   description: menu.description,
      //   parentId: menu.parentId,
      //   order: menu.order,
      //   isActive: menu.isActive,
      //   icon: menu.icon,
      //   path: menu.path,
      //   permissions: menu.permissions ? JSON.parse(menu.permissions) : [],
      //   metadata: menu.metadata ? JSON.parse(menu.metadata) : {},
      // }));

      // === MySQL 직접 연결 예시 ===
      // const connection = await mysql.createConnection(dbConfig);
      // const [rows] = await connection.execute(`
      //   SELECT id, label, description, parent_id as parentId,
      //          \`order\`, is_active as isActive, icon, path,
      //          permissions, metadata
      //   FROM menus
      //   WHERE is_active = 1
      //   ORDER BY parent_id ASC, \`order\` ASC
      // `);
      // await connection.end();
      //
      // return (rows as any[]).map(row => ({
      //   ...row,
      //   permissions: row.permissions ? JSON.parse(row.permissions) : [],
      //   metadata: row.metadata ? JSON.parse(row.metadata) : {},
      // }));

      // === PostgreSQL 예시 ===
      // const pool = new Pool({
      //   host: process.env.DB_HOST,
      //   user: process.env.DB_USER,
      //   password: process.env.DB_PASSWORD,
      //   database: process.env.DB_NAME,
      //   port: parseInt(process.env.DB_PORT || '5432'),
      // });
      //
      // const result = await pool.query(`
      //   SELECT id, label, description, parent_id as "parentId",
      //          "order", is_active as "isActive", icon, path,
      //          permissions, metadata
      //   FROM menus
      //   WHERE is_active = true
      //   ORDER BY parent_id ASC, "order" ASC
      // `);
      //
      // return result.rows.map(row => ({
      //   ...row,
      //   permissions: row.permissions ? JSON.parse(row.permissions) : [],
      //   metadata: row.metadata ? JSON.parse(row.metadata) : {},
      // }));

      // 임시: 환경변수로 실제 DB 사용 여부 제어
      if (process.env.USE_MOCK_DATA !== 'false') {
        return this.getMockData();
      }

      // 실제 DB 연결이 설정되지 않은 경우 에러 발생
      throw new Error(
        'Database connection not configured. Set environment variables or use mock data.',
      );
    } catch (error) {
      console.error('Database query failed:', error);

      // 개발 환경에서는 목 데이터로 fallback
      if (process.env.NODE_ENV === 'development') {
        console.warn('Falling back to mock data in development mode');
        return this.getMockData();
      }

      throw error;
    }
  }

  // 메뉴 생성
  async createMenu(
    menu: Omit<NavigationConfig, 'id'>,
  ): Promise<NavigationConfig> {
    try {
      // 실제 DB 삽입 예시:
      // const newMenu = await prisma.menu.create({
      //   data: {
      //     ...menu,
      //     permissions: menu.permissions ? JSON.stringify(menu.permissions) : null,
      //     metadata: menu.metadata ? JSON.stringify(menu.metadata) : null,
      //   }
      // });

      // 임시: 목 데이터에 추가 (실제로는 DB에 저장)
      const newMenu: NavigationConfig = {
        ...menu,
        id: `menu_${Date.now()}`, // 실제로는 DB에서 자동 생성
      };

      return newMenu;
    } catch (error) {
      console.error('Failed to create menu:', error);
      throw error;
    }
  }

  // 메뉴 수정
  async updateMenu(
    id: string,
    updates: Partial<NavigationConfig>,
  ): Promise<NavigationConfig> {
    try {
      // 실제 DB 업데이트 예시:
      // const updatedMenu = await prisma.menu.update({
      //   where: { id },
      //   data: {
      //     ...updates,
      //     permissions: updates.permissions ? JSON.stringify(updates.permissions) : undefined,
      //     metadata: updates.metadata ? JSON.stringify(updates.metadata) : undefined,
      //   }
      // });

      // 임시: 업데이트된 메뉴 반환
      const updatedMenu: NavigationConfig = {
        id,
        label: '',
        order: 0,
        isActive: true,
        ...updates,
      };

      return updatedMenu;
    } catch (error) {
      console.error('Failed to update menu:', error);
      throw error;
    }
  }

  // 메뉴 삭제
  async deleteMenu(id: string): Promise<void> {
    try {
      // 실제 DB 삭제 예시:
      // await prisma.menu.delete({ where: { id } });

      console.log(`Menu ${id} deleted (mock)`);
    } catch (error) {
      console.error('Failed to delete menu:', error);
      throw error;
    }
  }

  // 개발용 목 데이터
  private getMockData(): NavigationConfig[] {
    return [
      {
        id: 'knowledge',
        label: '챗봇 응답 지식 관리',
        description:
          'Manages knowledge base and related data for chatbot responses to user questions',
        order: 1,
        isActive: true,
      },
      {
        id: 'chunks',
        label: '지식 청크 관리',
        description:
          'Systematically manages knowledge units used in chatbot responses',
        parentId: 'knowledge',
        order: 1,
        isActive: true,
      },
      {
        id: 'commercial',
        label: 'Commercial',
        description:
          'Manages knowledge and information related to commercial operations',
        parentId: 'chunks',
        order: 1,
        isActive: true,
      },
      {
        id: 'bsa',
        label: 'Basic Slot Allocation(BSA)',
        description:
          'Manages knowledge and rules related to basic slot allocation',
        parentId: 'commercial',
        order: 1,
        isActive: true,
        path: '/knowledge/chunks/commercial/bsa',
      },
      {
        id: 'vsc',
        label: 'Vessel Space Control(VSC)',
        description:
          'Manages knowledge and rules related to vessel space control',
        parentId: 'commercial',
        order: 2,
        isActive: true,
        path: '/knowledge/chunks/commercial/vsc',
      },
      {
        id: 'management',
        label: '환경 설정',
        description: 'System management and configuration',
        order: 2,
        isActive: true,
      },
      {
        id: 'menus',
        label: '메뉴 관리',
        description: 'Manages application menu structure',
        parentId: 'management',
        order: 1,
        isActive: true,
        path: '/management/menus',
      },
      {
        id: 'programs',
        label: '프로그램 관리',
        description: 'Manages application programs and modules',
        parentId: 'management',
        order: 2,
        isActive: true,
        path: '/management/programs',
      },
      {
        id: 'users',
        label: '사용자 관리',
        description: 'Manages system users and their roles',
        parentId: 'management',
        order: 3,
        isActive: true,
        path: '/management/users',
      },
    ];
  }
}

// 싱글톤 인스턴스 export
export const menuDatabaseService = new MenuDatabaseService();
