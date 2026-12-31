import { RequestHandler } from 'express';
import { Bill } from '../models/bill.model';

export const getSummary: RequestHandler = async (_req, res, next) => {
  try {
    const now = new Date();
    const startToday = new Date(now);
    startToday.setHours(0, 0, 0, 0);
    const startYesterday = new Date(startToday);
    startYesterday.setDate(startYesterday.getDate() - 1);
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const salesBetween = (start: Date, end: Date) => Bill.aggregate([
      { $match: { isActive: { $ne: false }, createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: null,
          sales: { $sum: '$grandTotal' },
          bills: { $sum: 1 },
        },
      },
    ]);

    const [today, yesterday, thisMonth, lastMonth] = await Promise.all([
      salesBetween(startToday, now),
      salesBetween(startYesterday, startToday),
      salesBetween(startMonth, now),
      salesBetween(startLastMonth, startMonth),
    ]);

    const todayStats = today[0];
    const yesterdayStats = yesterday[0];
    const thisMonthStats = thisMonth[0];
    const lastMonthStats = lastMonth[0];
    const thisMonthBills = thisMonthStats?.bills ?? 0;
    const lastMonthBills = lastMonthStats?.bills ?? 0;

    res.json({
      success: true,
      data: {
        salesToday: todayStats?.sales ?? 0,
        yesterdaySales: yesterdayStats?.sales ?? 0,
        salesMonth: thisMonthStats?.sales ?? 0,
        lastMonthSales: lastMonthStats?.sales ?? 0,
        billsGenerated: thisMonthBills,
        averageOrderValue: thisMonthBills ? thisMonthStats.sales / thisMonthBills : 0,
        lastMonthAverageOrderValue: lastMonthBills ? lastMonthStats.sales / lastMonthBills : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getSalesTrend: RequestHandler = async (req, res, next) => {
  try {
    const range = req.query.range === 'week' || req.query.range === 'year' ? req.query.range : 'month';
    const now = new Date();
    let start: Date;
    let unit: 'day' | 'month';

    if (range === 'week') {
      start = new Date(now);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      unit = 'day';
    } else if (range === 'year') {
      start = new Date(now.getFullYear(), 0, 1);
      unit = 'month';
    } else {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      unit = 'day';
    }

    const rows = await Bill.aggregate([
      { $match: { isActive: { $ne: false }, createdAt: { $gte: start, $lte: now } } },
      {
        $group: {
          _id: unit === 'day'
            ? { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
            : { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalSales: { $sum: '$grandTotal' },
          billCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const data = rows.map((row) => ({
      label: unit === 'day'
        ? new Date(`${row._id}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
        : new Date(`${row._id}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short' }),
      totalSales: row.totalSales,
      billCount: row.billCount,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const getCategorySales: RequestHandler = async (_req, res, next) => {
  try {
    const data = await Bill.aggregate([
      { $match: { isActive: { $ne: false } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.categoryName',
          totalSales: { $sum: '$items.itemTotal' },
          itemCount: { $sum: '$items.quantity' },
        },
      },
      { $sort: { totalSales: -1 } },
      {
        $project: {
          _id: 0,
          categoryName: '$_id',
          totalSales: 1,
          itemCount: 1,
        },
      },
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
