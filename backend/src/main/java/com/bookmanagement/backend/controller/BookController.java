package com.bookmanagement.backend.controller;

import com.bookmanagement.backend.dto.Result;
import com.bookmanagement.backend.entity.Book;
import com.bookmanagement.backend.entity.BorrowRecord;
import com.bookmanagement.backend.entity.User;
import com.bookmanagement.backend.repository.BookRepository;
import com.bookmanagement.backend.repository.BorrowRecordRepository;
import com.bookmanagement.backend.repository.UserRepository;
import com.bookmanagement.backend.security.CustomUserDetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/books")
public class BookController {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BorrowRecordRepository borrowRecordRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public Result<List<Book>> listBooks() {
        return Result.success(bookRepository.findAll());
    }

    @PostMapping("/{bookId}/borrow")
    public Result<Void> borrowBook(@PathVariable Long bookId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        Optional<Book> optionalBook = bookRepository.findById(bookId);
        if (optionalBook.isEmpty()) {
            return Result.error("书籍不存在");
        }

        Book book = optionalBook.get();
        if (book.getAvailableStock() <= 0) {
            return Result.error("库存不足");
        }

        User user = userDetails.getUser();
        
        // Prevent borrowing if user is suspended
        user = userRepository.findById(user.getId()).orElse(user);
        if (user.getStatus() == 0) {
            return Result.error(403, "您的账号已停用，无法借书");
        }

        // Check if user already borrowed this book and hasn't returned
        List<BorrowRecord> userRecords = borrowRecordRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        boolean alreadyBorrowed = userRecords.stream()
            .anyMatch(r -> r.getBook().getId().equals(bookId) && (r.getStatus() == 0 || r.getStatus() == 3));
            
        if (alreadyBorrowed) {
            return Result.error("您已经借阅了该书，请先归还");
        }

        // Deduct stock
        book.setAvailableStock(book.getAvailableStock() - 1);
        bookRepository.save(book);

        // Create record
        BorrowRecord record = new BorrowRecord();
        record.setUser(user);
        record.setBook(book);
        record.setBorrowDate(LocalDateTime.now());
        record.setDueDate(LocalDateTime.now().plusDays(7));
        record.setStatus(0);
        borrowRecordRepository.save(record);

        return Result.success();
    }

    @GetMapping("/my-records")
    public Result<List<BorrowRecord>> myRecords(@AuthenticationPrincipal CustomUserDetails userDetails) {
        // Update statuses dynamically based on current time before returning
        List<BorrowRecord> records = borrowRecordRepository.findByUserIdOrderByCreatedAtDesc(userDetails.getUser().getId());
        boolean userNeedsUpdate = false;
        User user = userRepository.findById(userDetails.getUser().getId()).get();

        int previousViolationCount = user.getViolationCount();

        for (BorrowRecord record : records) {
            if (record.getStatus() == 0 && LocalDateTime.now().isAfter(record.getDueDate())) {
                record.setStatus(3); // Unreturned and overdue
                borrowRecordRepository.save(record);
            }
        }

        return Result.success(records);
    }

    @PostMapping("/records/{recordId}/return")
    public Result<Void> returnBook(@PathVariable Long recordId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        Optional<BorrowRecord> optionalRecord = borrowRecordRepository.findById(recordId);
        if (optionalRecord.isEmpty()) {
            return Result.error("借阅记录不存在");
        }

        BorrowRecord record = optionalRecord.get();
        if (!record.getUser().getId().equals(userDetails.getUser().getId())) {
            return Result.error("无权操作");
        }

        if (record.getStatus() != 0 && record.getStatus() != 3) {
            return Result.error("该书已归还");
        }

        LocalDateTime now = LocalDateTime.now();
        record.setReturnDate(now);

        User user = userRepository.findById(userDetails.getUser().getId()).get();

        if (now.isAfter(record.getDueDate())) {
            record.setStatus(2); // Returned but overdue
            user.setViolationCount(user.getViolationCount() + 1);
            if (user.getViolationCount() >= 3) {
                user.setStatus(0); // Suspend account
            }
            userRepository.save(user);
        } else {
            record.setStatus(1); // Returned on time
        }

        borrowRecordRepository.save(record);

        // Restore stock
        Book book = record.getBook();
        book.setAvailableStock(book.getAvailableStock() + 1);
        bookRepository.save(book);

        return Result.success();
    }
}
