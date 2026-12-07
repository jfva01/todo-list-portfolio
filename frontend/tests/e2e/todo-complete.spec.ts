import { test, expect } from '@playwright/test';

test.describe('Todo - Complete', () => {
  test('user can complete todo', async ({ page }, testInfo) => {
    // Arrange: abrir la app (la sesión viene del storageState del proyecto)
    // y crear una tarea con título único por navegador y ejecución.
    await page.goto('/');
    const titulo = `Tarea-${testInfo.project.name}-${Date.now()}`;

    await page.getByPlaceholder(/Título de la tarea/i).fill(titulo);
    await page.getByTestId('create-tarea-button').click();

    const todoItem = page.getByTestId('todo-item').filter({ hasText: titulo });
    await expect(todoItem).toBeVisible();

    // Act: Marcar la tarea como completada.
    const checkbox = todoItem.getByRole('checkbox');
    await checkbox.check();

    // Assert: El checkbox queda marcado y su nombre accesible ofrece "pendiente"
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveAttribute('aria-label',/como pendiente/i);
  });
});