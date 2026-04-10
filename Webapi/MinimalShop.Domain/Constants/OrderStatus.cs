namespace MinimalShop.Domain.Constants
{
    public static class OrderStatus
    {
        public const string Pending = "待處理";
        public const string Shipped = "已出貨";
        public const string Completed = "已完成";
        public const string Cancelled = "已取消";
        public const string ReturnPending = "退貨申請中";
        public const string Returned = "已退貨";
    }
}
