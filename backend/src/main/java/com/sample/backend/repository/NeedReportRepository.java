
package com.sample.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.sample.backend.models.NeedReport;

@Repository
public interface NeedReportRepository
        extends JpaRepository<NeedReport, Long> {
}
