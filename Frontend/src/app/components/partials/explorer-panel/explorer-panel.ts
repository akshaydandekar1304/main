import { Component, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import type { NavigationItem } from '../../../shared/interfaces/NavigationItem';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-explorer-panel',
  styleUrl: './explorer-panel.css',
  templateUrl: './explorer-panel.html',
})
export class ExplorerPanel {
  private readonly router = inject(Router);
  readonly pinnedOpen = input(false);
  private isHoverExpanded = false;

  get isExpanded(): boolean {
    return this.pinnedOpen() || this.isHoverExpanded;
  }
  activeItem = 'Reports';
  private openGroups = new Set<string>(['Reports']);

  readonly logoSrc = '/icons/BananaChimp.svg';

  readonly items: NavigationItem[] = [
    { label: 'Dashboard', icon: '', iconSrc: '/icons/dashboard-outline-badged.svg' },
    {
      label: 'Offerings',
      icon: '',
      iconSrc: '/icons/offering.svg',
      children: ['Courses', 'Programs'],
    },
    {
      label: 'Test Portal',
      icon: '',
      iconSrc: '/icons/testPortral.svg',
      children: ['Tests', 'Results'],
    },
    {
      label: 'Reports',
      icon: '',
      iconSrc: '/icons/reports.svg',
      children: ['Sales', 'Orders', 'Users'],
    },
    {
      label: 'Marketing',
      icon: '',
      iconSrc: '/icons/marketing.svg',
      children: ['Coupons', 'Campaigns', 'Announcements'],
    },
    {
      label: 'Support',
      icon: '',
      iconSrc: '/icons/support.svg',
      children: ['Help Center', 'Contact Support'],
    },
    {
      label: 'Settings',
      icon: '',
      iconSrc: '/icons/settings.svg',
      children: ['Profile', 'Preferences'],
    },
    { label: 'Custom Sections', icon: '⌘', children: ['Manage Sections'] },
  ];

  expand(): void {
    this.isHoverExpanded = true;
  }

  collapse(): void {
    this.isHoverExpanded = false;
  }

  isGroupOpen(label: string): boolean {
    return this.openGroups.has(label);
  }

  select(item: NavigationItem): void {
    if (item.label === 'Dashboard') {
      void this.router.navigateByUrl('/');
    }
    if (!this.isExpanded) this.expand();
    this.activeItem = item.label;
    if (item.children) {
      if (this.openGroups.has(item.label)) this.openGroups.delete(item.label);
      else this.openGroups.add(item.label);
    }
  }

  isItemActive(label: string): boolean {
    if (this.router.isActive('/reports', {
      paths: 'subset', queryParams: 'ignored', matrixParams: 'ignored', fragment: 'ignored',
    })) {
      return label === 'Reports';
    }
    if (this.router.url.startsWith('/marketing/')) return label === 'Marketing';
    return this.activeItem === label;
  }

  selectChild(label: string, event: MouseEvent): void {
    event.stopPropagation();
    this.activeItem = label;
  }
}
