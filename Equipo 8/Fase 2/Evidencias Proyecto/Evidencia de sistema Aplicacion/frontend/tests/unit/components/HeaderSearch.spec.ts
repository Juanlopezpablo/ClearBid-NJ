import { mount, flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import HeaderSearch from '@/components/layout/HeaderSearch.vue'
async function render(initial = '/home') {
  const router = createRouter({ history: createMemoryHistory(), routes: ['/home', '/search'].map(path => ({ path, component: { render: () => null } })) })
  await router.push(initial)
  const wrapper = mount(HeaderSearch, { global: { plugins: [router] } })
  return { wrapper, router }
}
describe('Barra de búsqueda del encabezado', () => {
  it('envía el texto recortado a los resultados con Enter o botón', async () => {
    const { wrapper, router } = await render()
    await wrapper.get('input').setValue('  acceso web  ')
    await wrapper.get('form').trigger('submit'); await flushPromises()
    expect(router.currentRoute.value.path).toBe('/search')
    expect(router.currentRoute.value.query).toEqual({ q: 'acceso web' })
  })
  it('abre y cierra el formulario móvil con la lupa y Escape', async () => {
    const { wrapper } = await render()
    const toggle = wrapper.get('button[aria-controls]')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    await wrapper.get('form').trigger('keydown', { key: 'Escape' })
    expect(toggle.attributes('aria-expanded')).toBe('false')
  })
  it('no navega con texto vacío o de un solo carácter', async () => {
    const { wrapper, router } = await render()
    await wrapper.get('input').setValue(' a ')
    await wrapper.get('form').trigger('submit'); await flushPromises()
    expect(router.currentRoute.value.path).toBe('/home')
    expect(wrapper.get('[role="alert"]').text()).toContain('2 y 200')
  })
  it('permite reemplazar una búsqueda desde la misma pantalla y cierra la barra móvil', async () => {
    const { wrapper, router } = await render('/search?q=primero&kind=document')
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('primero')
    await wrapper.get('button[aria-controls]').trigger('click')
    await wrapper.get('input').setValue('segundo & prueba')
    await wrapper.get('form').trigger('submit'); await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ q: 'segundo & prueba' })
    expect(wrapper.get('button[aria-controls]').attributes('aria-expanded')).toBe('false')
  })
})
