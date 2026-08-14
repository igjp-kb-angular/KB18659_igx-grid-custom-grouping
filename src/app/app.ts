import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DefaultSortingStrategy, SortingDirection } from '@infragistics/igniteui-angular/core';
import { IGX_GRID_DIRECTIVES } from '@infragistics/igniteui-angular/grids/grid';

interface SalesOrder {
  orderId: string;
  customer: string;
  region: string;
  amount: number;
}

// customer を第一キー、region を第二キーにして事前ソートすることで、同じ customer+region の
// 行を確実に隣接させる。
class CustomerRegionSortingStrategy extends DefaultSortingStrategy {
  public override sort(
    data: SalesOrder[],
    fieldName: string,
    dir: SortingDirection,
    _ignoreCase: boolean,
    valueResolver: (obj: any, key: string, isDate?: boolean) => any,
    isDate?: boolean,
  ): SalesOrder[] {
    const reverse = dir === SortingDirection.Desc ? -1 : 1;
    return [...data].sort((a, b) => {
      const customerCompare =
        reverse * this.compareValues(valueResolver(a, fieldName, isDate), valueResolver(b, fieldName, isDate));
      return customerCompare !== 0 ? customerCompare : reverse * this.compareValues(a.region, b.region);
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [IGX_GRID_DIRECTIVES],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly data = signal<SalesOrder[]>([
    { orderId: 'ORD-1001', customer: 'さくら商事株式会社', region: '関東', amount: 1200000 },
    { orderId: 'ORD-1002', customer: 'さくら商事株式会社', region: '関東', amount: 850000 },
    { orderId: 'ORD-1003', customer: 'さくら商事株式会社', region: '近畿', amount: 1530000 },
    { orderId: 'ORD-1004', customer: 'さくら商事株式会社', region: '近畿', amount: 980000 },
    { orderId: 'ORD-1005', customer: 'みどり工業株式会社', region: '関東', amount: 2200000 },
    { orderId: 'ORD-1006', customer: 'みどり工業株式会社', region: '関東', amount: 430000 },
    { orderId: 'ORD-1007', customer: 'さくら商事株式会社', region: '関東', amount: 670000 },
    { orderId: 'ORD-1008', customer: 'さくら商事株式会社', region: '近畿', amount: 1150000 },
    { orderId: 'ORD-1009', customer: '青空フーズ株式会社', region: '中部', amount: 540000 },
  ]);

  
  protected readonly customerSortStrategy = CustomerRegionSortingStrategy.instance();

  protected readonly groupingExpressions = [
    {
      fieldName: 'customer',
      dir: SortingDirection.Asc,
      ignoreCase: true,
      strategy: this.customerSortStrategy,
    },
  ];

  protected readonly formatCurrency = (value: number) => `¥${value.toLocaleString('ja-JP')}`;

  // 第3・第4引数(行データ全体)で region を比較してグループを分ける
  protected readonly customerGroupingComparer = (
    a: string,
    b: string,
    currRec?: SalesOrder,
    groupRec?: SalesOrder,
  ): number => {
    if (a !== b) {
      return -1;
    }
    return currRec?.region === groupRec?.region ? 0 : -1;
  };
}
