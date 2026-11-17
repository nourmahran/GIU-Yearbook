import { SavedService } from './saved.service';

describe('SavedService', () => {
  let service: SavedService;
  beforeEach(() => { service = new SavedService(); });

  it('starts with nobody saved', () => {
    expect(service.ids()).toEqual([]);
    expect(service.count()).toBe(0);
  });
  it('saves a student once and removes them on the second toggle', () => {
    service.toggle(3);
    expect(service.isSaved(3)).toBe(true);
    expect(service.count()).toBe(1);
    service.toggle(3);
    expect(service.isSaved(3)).toBe(false);
    expect(service.count()).toBe(0);
  });
  it('keeps students independent', () => {
    service.toggle(1); service.toggle(2); service.toggle(1);
    expect(service.ids()).toEqual([2]);
    expect(service.isSaved(1)).toBe(false);
    expect(service.isSaved(2)).toBe(true);
  });
  it('returns a new array without changing the previous snapshot', () => {
    const before = service.ids();
    service.toggle(1);
    expect(service.ids()).not.toBe(before);
    expect(before).toEqual([]);
  });
});
