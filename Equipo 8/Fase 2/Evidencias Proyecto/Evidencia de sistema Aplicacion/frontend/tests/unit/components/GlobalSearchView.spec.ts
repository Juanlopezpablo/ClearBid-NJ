import { mount, flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import GlobalSearchView from '@/views/GlobalSearchView.vue'
const mocks = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('@/services/api', () => ({ apiClient: mocks }))
async function render(initial = '/search') {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/search', component: { render: () => null } }] })
  await router.push(initial)
  const wrapper = mount(GlobalSearchView, { global: { plugins: [router], stubs: { AppHeader: true, TicketComments: true, EvidenceFiles: true } } })
  await flushPromises()
  return { wrapper, router }
}
describe('Buscador global', () => {
  beforeEach(() => { vi.resetAllMocks() })
  it('resalta texto y conserva contenido HTML como texto seguro', async () => {
    mocks.get.mockResolvedValue({ data: { total: 1, items: [{ id: '1', kind: 'document', title: 'Manual web', snippet: '<script>web</script>' }] } })
    const { wrapper } = await render()
    await wrapper.get('input').setValue('web')
    await wrapper.get('form').trigger('submit'); await flushPromises()
    expect(wrapper.findAll('mark').map(mark => mark.text())).toEqual(['web', 'web'])
    expect(wrapper.find('script').exists()).toBe(false)
    expect(wrapper.text()).toContain('<script>web</script>')
  })
  it('conserva filtros al paginar aunque se edite el formulario', async () => {
    mocks.get.mockResolvedValue({ data: { total: 26, items: [] } })
    const { wrapper } = await render()
    await wrapper.get('input').setValue('manual'); await wrapper.get('select').setValue('document')
    await wrapper.get('form').trigger('submit'); await flushPromises()
    await wrapper.get('input').setValue('otro')
    await wrapper.findAll('button').find(button => button.text() === 'Siguiente')!.trigger('click'); await flushPromises()
    expect(mocks.get.mock.lastCall?.[1].params).toMatchObject({ q: 'manual', kind: 'document', skip: 25 })
  })
  it('informa errores sin mostrar resultados antiguos', async () => {
    mocks.get.mockRejectedValue(new Error('desconectado'))
    const { wrapper } = await render()
    await wrapper.get('input').setValue('manual'); await wrapper.get('form').trigger('submit'); await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('No se pudo completar')
    expect(wrapper.find('article').exists()).toBe(false)
  })
  it('aplica automáticamente el texto enviado desde el encabezado', async () => {
    mocks.get.mockResolvedValue({ data: { total: 1, items: [{ id: '1', kind: 'ticket', title: 'Acceso', snippet: 'Formulario' }] } })
    const { wrapper } = await render('/search?q=Acceso')
    expect(mocks.get.mock.lastCall?.[1].params).toMatchObject({ q: 'Acceso', kind: 'all', skip: 0 })
    expect((wrapper.get('input').element as HTMLInputElement).value).toBe('Acceso')
    expect(wrapper.find('article').text()).toContain('Acceso')
  })
  it('actualiza la búsqueda en la misma pantalla y al volver atrás', async () => {
    mocks.get.mockResolvedValue({ data: { total: 0, items: [] } })
    const { router } = await render('/search?q=primero&kind=document')
    await router.push('/search?q=segundo'); await flushPromises()
    expect(mocks.get.mock.lastCall?.[1].params).toMatchObject({ q: 'segundo', kind: 'all' })
    router.back(); await new Promise(resolve => setTimeout(resolve, 0)); await flushPromises()
    expect(mocks.get.mock.lastCall?.[1].params).toMatchObject({ q: 'primero', kind: 'document' })
  })
  it('ignora consultas de URL inválidas y descarta resultados anteriores', async () => {
    mocks.get.mockResolvedValue({ data: { total: 1, items: [{ id: '1', kind: 'ticket', title: 'Anterior', snippet: '' }] } })
    const { wrapper, router } = await render('/search?q=anterior')
    await router.push({ path: '/search', query: { q: 'x'.repeat(201) } }); await flushPromises()
    expect(wrapper.get('[role="alert"]').text()).toContain('200')
    expect(wrapper.find('article').exists()).toBe(false)
    expect(mocks.get).toHaveBeenCalledTimes(1)
  })

})
