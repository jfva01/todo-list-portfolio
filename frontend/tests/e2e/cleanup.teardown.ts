import { test as teardown, expect } from '@playwright/test';

// Este teardown BORRA datos: solo puede ejecutarse contra un entorno local
const API_URL = 'http://localhost:5021';
const USUARIO_PRUEBA = { email: 'demo@todoapp.com', password: 'Demo123!' };

const esLocal = (url?: string) => {
    try{
        return ['localhost', '127.0.0.1'].includes(new URL(url ?? '').hostname);
    }catch{
        return false;
    }
};

teardown('Limpiar tareas del usuario de prueba', async({ request, baseURL }) =>{
    // Arrange: negarse a limpiar si el front o la API no son locales
    expect(esLocal(API_URL),`API_URL no es local:${API_URL}`).toBe(true);
    expect(esLocal(baseURL),`baseURL no es local:${baseURL}`).toBe(true);

    const login = await request.post(`${API_URL}/api/auth/login`, { data: USUARIO_PRUEBA });
    expect(login.ok(), 'Login del usuario de prueba').toBeTruthy();
    const { token } = await login.json();
    const headers = { Authorization: `Bearer ${token}` };

    // Act: listar y borrar las tareas del usuario de prueba
    const lista = await request.get(`${API_URL}/api/tareas`, { headers });
    expect(lista.ok(), 'GET /api/tareas').toBeTruthy();
    const tareas: { id: number }[] = await lista.json();

    for(const tarea of tareas){
        const res = await request.delete(`${API_URL}/api/tareas/${tarea.id}`, { headers });
        expect(res.ok(), `DELETE /api/tareas/${tarea.id}`).toBeTruthy();
    }

    // Assert: no queda ninguna tarea
    const final = await request.get(`${API_URL}/api/tareas`, { headers });
    expect(await final.json()).toHaveLength(0);
});