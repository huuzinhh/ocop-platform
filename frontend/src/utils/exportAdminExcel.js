import dayjs from 'dayjs';

const escapeHtml = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatCurrency = (val) => Number(val || 0).toLocaleString('vi-VN');

export function exportAdminOverviewExcel({
  exportedBy,
  timeFilter,
  totalRevenue,
  targetRevenue,
  targetPercent,
  totalOrders,
  completedOrders,
  processingOrders,
  completionRate,
  totalUsers,
  producerCount,
  pendingCerts,
  totalProducts,
  totalBatches,
  totalUnitsSold,
  peakDay,
  avgRevenuePerDay,
  timeline = [],
  topSellingProducts = [],
  orders = [],
  getStatusLabel,
}) {
  const exportedAt = dayjs().format('DD/MM/YYYY HH:mm:ss');
  const fileDate = dayjs().format('YYYY-MM-DD');

  const kpiRows = [
    ['Tổng doanh thu (VNĐ)', `${formatCurrency(totalRevenue)} đ`, `Mục tiêu: ${formatCurrency(targetRevenue)} đ (${targetPercent}%)`],
    ['Đỉnh điểm doanh thu', `${formatCurrency(peakDay?.revenue)} đ`, `Ngày ${peakDay?.date || '--'} (${peakDay?.orderCount || 0} đơn)`],
    ['Doanh thu trung bình / ngày', `${formatCurrency(avgRevenuePerDay)} đ`, 'Tính bình quân 30 ngày'],
    ['Tổng đơn hàng toàn sàn', totalOrders, `Đã giao: ${completedOrders} | Đang xử lý: ${processingOrders}`],
    ['Tỷ lệ hoàn tất đơn hàng', `${completionRate}%`, `${totalUnitsSold} sản phẩm đã tiêu thụ`],
    ['Thành viên & Hợp tác xã', `${totalUsers} thành viên`, `${producerCount} Hợp tác xã bản địa`],
    ['Hồ sơ thẩm định OCOP chờ duyệt', `${pendingCerts} hồ sơ`, 'Cần quản trị viên xét duyệt'],
    ['Kho sản phẩm & Lô hàng QR', `${totalProducts} sản phẩm`, `${totalBatches} lô hàng truy xuất QR`],
  ];

  const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: "Times New Roman", Arial, sans-serif; font-size: 11pt; color: #1e293b; }
    table { border-collapse: collapse; width: 100%; margin-bottom: 18px; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 10px; vertical-align: middle; }
    .title { font-size: 16pt; font-weight: bold; color: #1b5e20; text-align: center; border: none; padding: 10px; }
    .subtitle { font-size: 10.5pt; color: #475569; text-align: center; border: none; padding-bottom: 12px; }
    .section-title { font-size: 12pt; font-weight: bold; color: #ffffff; background-color: #1b5e20; text-align: left; padding: 8px 10px; }
    .th-header { background-color: #ecfdf5; color: #1b5e20; font-weight: bold; text-align: center; }
    .num { text-align: right; mso-number-format:"\\#\\,\\#\\#0"; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .highlight { background-color: #f0fdf4; font-weight: bold; color: #166534; }
  </style>
</head>
<body>
  <table>
    <tr>
      <td colspan="10" class="title">BÁO CÁO TỔNG QUAN HỆ THỐNG SÀN ĐẶC SẢN OCOP VIỆT NAM</td>
    </tr>
    <tr>
      <td colspan="10" class="subtitle">
        Ngày xuất: ${escapeHtml(exportedAt)} &nbsp;|&nbsp; Người xuất: ${escapeHtml(exportedBy)} &nbsp;|&nbsp; Kỳ thống kê: ${escapeHtml(timeFilter)}
      </td>
    </tr>
  </table>

  <table>
    <tr><td colspan="3" class="section-title">I. CHỈ SỐ TỔNG QUAN HỆ THỐNG (KPI)</td></tr>
    <tr>
      <th class="th-header">Chỉ tiêu</th>
      <th class="th-header">Giá trị</th>
      <th class="th-header">Chi tiết / Ghi chú</th>
    </tr>
    ${kpiRows
      .map(
        ([label, value, note]) => `
    <tr>
      <td class="bold">${escapeHtml(label)}</td>
      <td class="center bold">${escapeHtml(value)}</td>
      <td>${escapeHtml(note)}</td>
    </tr>`
      )
      .join('')}
  </table>

  <table>
    <tr><td colspan="6" class="section-title">II. DOANH THU &amp; TĂNG TRƯỞNG THEO NGÀY</td></tr>
    <tr>
      <th class="th-header">STT</th>
      <th class="th-header">Ngày</th>
      <th class="th-header">Số đơn hàng</th>
      <th class="th-header">Số sản phẩm bán</th>
      <th class="th-header">Doanh thu (VNĐ)</th>
      <th class="th-header">Ghi chú</th>
    </tr>
    ${timeline
      .map((item, idx) => {
        const rev = Number(item.revenue) || 0;
        const isPeak = peakDay && item.date === peakDay.date && rev > 0;
        return `
    <tr class="${isPeak ? 'highlight' : ''}">
      <td class="center">${idx + 1}</td>
      <td class="center">${escapeHtml(item.date)}</td>
      <td class="num">${Number(item.orderCount || 0)}</td>
      <td class="num">${Number(item.unitsSold || 0)}</td>
      <td class="num">${rev}</td>
      <td class="center">${isPeak ? 'Đỉnh điểm doanh thu' : ''}</td>
    </tr>`;
      })
      .join('')}
  </table>

  <table>
    <tr><td colspan="4" class="section-title">III. TOP SẢN PHẨM BÁN CHẠY</td></tr>
    <tr>
      <th class="th-header">Hạng</th>
      <th class="th-header">Tên sản phẩm</th>
      <th class="th-header">Số lượt bán</th>
      <th class="th-header">Doanh thu (VNĐ)</th>
    </tr>
    ${
      topSellingProducts.length === 0
        ? '<tr><td colspan="4" class="center">Chưa có dữ liệu xếp hạng sản phẩm</td></tr>'
        : topSellingProducts
            .map(
              (p, idx) => `
    <tr>
      <td class="center bold">${idx + 1}</td>
      <td>${escapeHtml(p.productName)}</td>
      <td class="num">${Number(p.quantitySold || 0)}</td>
      <td class="num">${Number(p.totalRevenue || 0)}</td>
    </tr>`
            )
            .join('')
    }
  </table>

  <table>
    <tr><td colspan="10" class="section-title">IV. DANH SÁCH ĐƠN HÀNG TOÀN SÀN (${orders.length} ĐƠN)</td></tr>
    <tr>
      <th class="th-header">STT</th>
      <th class="th-header">Mã đơn hàng</th>
      <th class="th-header">Khách hàng</th>
      <th class="th-header">Số điện thoại</th>
      <th class="th-header">Sản phẩm</th>
      <th class="th-header">Ngày đặt</th>
      <th class="th-header">Phương thức TT</th>
      <th class="th-header">Trạng thái TT</th>
      <th class="th-header">Tổng tiền (VNĐ)</th>
      <th class="th-header">Trạng thái đơn</th>
    </tr>
    ${
      orders.length === 0
        ? '<tr><td colspan="10" class="center">Chưa có đơn hàng nào</td></tr>'
        : orders
            .map((o, idx) => {
              const itemsText =
                o.items && o.items.length > 0
                  ? o.items.map((it) => `${it.productName} (x${it.quantity})`).join('; ')
                  : 'Đặc sản OCOP';
              const createdStr = o.createdAt ? dayjs(o.createdAt).format('DD/MM/YYYY HH:mm') : '--';
              const statusText = getStatusLabel ? getStatusLabel(o.status) : o.status;
              return `
    <tr>
      <td class="center">${idx + 1}</td>
      <td class="center bold">${escapeHtml(o.orderCode)}</td>
      <td>${escapeHtml(o.recipientName || o.username || 'Khách hàng OCOP')}</td>
      <td class="center" style="mso-number-format:'\\@';">${escapeHtml(o.recipientPhone || '')}</td>
      <td>${escapeHtml(itemsText)}</td>
      <td class="center">${escapeHtml(createdStr)}</td>
      <td class="center">${escapeHtml(o.paymentMethod || '')}</td>
      <td class="center">${escapeHtml(o.paymentStatus || '')}</td>
      <td class="num">${Number(o.totalAmount || 0)}</td>
      <td class="center">${escapeHtml(statusText)}</td>
    </tr>`;
            })
            .join('')
    }
  </table>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ocop-bao-cao-tong-quan-${fileDate}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
