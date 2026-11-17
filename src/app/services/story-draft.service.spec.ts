import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { StoryDraft } from '../models/story-draft.model';
import { StoryDraftService } from './story-draft.service';

describe('StoryDraftService', () => {
  let drafts: StoryDraftService;
  const values: StoryDraft = { quote: '', story: 'Incomplete draft', moment: '', next: '', consent: false };
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    drafts = TestBed.inject(StoryDraftService);
  });
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
  it('saves, loads and clears incomplete drafts by student key', () => {
    expect(drafts.load('1')).toBeNull();
    const savedAt = drafts.save('7', values);
    expect(savedAt).toEqual(expect.any(String));
    expect(localStorage.getItem('giu:story-draft:7')).not.toBeNull();
    expect(drafts.load('7')).toEqual({ savedAt, values });
    drafts.clear('7');
    expect(drafts.load('7')).toBeNull();
  });
  it('keeps different students independent', () => {
    drafts.save('1', values); drafts.save('2', { ...values, story: 'Another student' });
    drafts.clear('1');
    expect(drafts.load('1')).toBeNull();
    expect(drafts.load('2')?.values.story).toBe('Another student');
  });
  it('returns null for damaged JSON', () => {
    localStorage.setItem('giu:story-draft:1', '{ this is not json');
    expect(drafts.load('1')).toBeNull();
  });
  it('returns null when storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    expect(drafts.save('1', values)).toBeNull();
  });
  it('rejects invalid dates and malformed form values', () => {
    localStorage.setItem('giu:story-draft:1', JSON.stringify({ savedAt: 'bad date', values }));
    expect(drafts.load('1')).toBeNull();
    localStorage.setItem('giu:story-draft:1', JSON.stringify({ savedAt: new Date().toISOString(), values: { ...values, quote: null } }));
    expect(drafts.load('1')).toBeNull();
  });
  it('handles blocked storage reads', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(drafts.load('1')).toBeNull();
    expect(drafts.loadPublished('1')).toBeNull();
  });
  it('keeps a draft if publication cannot be written', () => {
    drafts.save('1', values);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    expect(drafts.publish('1', values)).toBe(false);
    expect(drafts.load('1')?.values).toEqual(values);
  });
  it('stores local publication and clears only its draft', () => {
    drafts.save('1', values);
    expect(drafts.publish('1', { ...values, quote: 'Published', consent: true })).toBe(true);
    expect(drafts.load('1')).toBeNull();
    expect(drafts.loadPublished('1')?.values.quote).toBe('Published');
    expect(drafts.loadPublished('2')).toBeNull();
  });
  it('recovers from damaged published JSON', () => {
    localStorage.setItem('giu:published-profile:1', '{');
    expect(drafts.loadPublished('1')).toBeNull();
  });
});
